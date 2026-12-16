import type { RecapBadge, RecapPage } from "@contract";
import { Image } from "expo-image";
import { useIsFocused, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Easing,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  chapterDuration,
  chapterAward,
  initialPlayback,
  storyAction,
  type Action,
} from "../../../../../shared/recap-story";
import { useRecap } from "@/api/queries";
import { useCar } from "@/car/car-provider";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { icons, type IconName } from "@/components/icons";
import { Panel } from "@/components/panel";
import { QueryView } from "@/components/query-view";
import { Screen } from "@/components/screen";
import { RecapCar } from "@/components/recap-car";
import { Text } from "@/components/text";
import { useConnection } from "@/connection/connection-provider";
import { authorization } from "@/connection/server";
import { useSwipe } from "@/hooks/use-swipe";
import { useNow } from "@/hooks/use-now";
import { radius, space } from "@/theme/tokens";
import { usePalette } from "@/theme/use-palette";
import { useReducedMotion } from "@/theme/use-reduced-motion";
import { useLargeText } from "@/theme/use-text-size";

function Artwork({ name, small = false }: { name: string; small?: boolean }) {
  const server = useConnection();
  return (
    <Image
      accessible={false}
      source={{
        uri: `${server.url}/recap/${name}.webp`,
        headers: authorization(server),
      }}
      cachePolicy="memory-disk"
      contentFit="contain"
      style={small ? styles.small : styles.medal}
    />
  );
}

function ActionButton({
  label,
  icon,
  onPress,
  disabled = false,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  disabled?: boolean;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.action,
        (pressed || disabled) && styles.pressed,
      ]}
    >
      <Icon name={icon} color={palette.foreground} />
    </Pressable>
  );
}

function Progress({ playing, onEnd }: { playing: boolean; onEnd: () => void }) {
  const value = useAnimatedValue(0);
  const remaining = useRef(chapterDuration);
  const end = useRef(onEnd);
  const palette = usePalette();
  useEffect(() => {
    end.current = onEnd;
  }, [onEnd]);
  useEffect(() => {
    if (!playing) return;
    const then = performance.now();
    const slide = Animated.timing(value, {
      duration: remaining.current,
      toValue: 1,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    slide.start(({ finished }) => {
      if (finished) end.current();
    });
    return () => {
      slide.stop();
      remaining.current = Math.max(
        1,
        remaining.current - (performance.now() - then),
      );
    };
  }, [playing, value]);
  return (
    <Animated.View
      style={[
        styles.fill,
        { backgroundColor: palette.foreground, transform: [{ scaleX: value }] },
      ]}
    />
  );
}

function Summary({ page }: { page: RecapPage }) {
  const large = useLargeText();
  return (
    <Screen withoutHeader>
      <Text variant="heading" accessibilityRole="header" style={styles.heading}>
        {page.collection}
      </Text>
      <Text variant="label">
        Select a badge to see its rule and your result.
      </Text>
      <Album badges={page.badges} />
      <View style={[styles.facts, large && styles.vertical]}>
        {page.chapters.slice(0, -1).map((c) => (
          <View key={c.shot} style={large ? styles.full : styles.half}>
            <Text variant="label">{c.title}</Text>
            <Text variant="value">{c.value}</Text>
          </View>
        ))}
      </View>
      {page.months.length ? (
        <Panel title="Month by month">
          {page.months.map((m) => (
            <View
              accessible
              accessibilityLabel={m.label}
              key={m.name}
              style={styles.month}
            >
              <Text variant="strong">{m.name}</Text>
              <Text variant="value">{m.distance}</Text>
              <Text variant="label">
                {m.drives} · {m.energy} added
              </Text>
            </View>
          ))}
        </Panel>
      ) : null}
      <Text variant="label">{page.subtitle}</Text>
    </Screen>
  );
}

function Review({ page, exit }: { page: RecapPage; exit: () => void }) {
  const [state, setState] = useState(initialPlayback);
  const { index, paused, summary, held } = state;
  const { width, height } = useWindowDimensions();
  const palette = usePalette();
  const large = useLargeText();
  const focus = useIsFocused();
  const motion = useReducedMotion();
  const reduced = motion || !page.animate || large;
  const count = page.chapters.length;
  const last = index === count - 1;
  const c = page.chapters[index];
  const badge = c && chapterAward(c.shot, page.badges);
  const act = (action: Action) =>
    setState((s) => storyAction(s, action, count));
  const running = focus && !paused && !held && !summary && !reduced;
  const now = useNow(30000);
  const swipe = useSwipe((delta) => act(delta > 0 ? "next" : "previous"));
  const scroll = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [index]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") setState((prev) => storyAction(prev, "pause", count));
    });
    return () => sub.remove();
  }, [count]);
  const expired = now.getTime() >= page.endsAt;
  const open = !expired && !!c;
  const compact = height < 740;
  return (
    <>
      {open && !summary && (
        <View style={styles.progress} accessible={false}>
          {page.chapters.map((part, i) => (
            <View
              key={part.shot}
              style={[
                styles.track,
                {
                  backgroundColor:
                    i < index || (reduced && i === index)
                      ? palette.foreground
                      : palette.border,
                },
              ]}
            >
              {index === i && !reduced && (
                <Progress playing={running} onEnd={() => act("next")} />
              )}
            </View>
          ))}
        </View>
      )}
      <View style={styles.controls}>
        {summary && (
          <ActionButton
            label="Back to story"
            icon={icons.chevronLeft}
            onPress={() => act("return")}
          />
        )}
        <Text
          accessibilityRole="header"
          variant="strong"
          style={styles.title}
          numberOfLines={2}
        >
          {page.title}
        </Text>
        {open && !summary && (
          <>
            {!large && (
              <Text variant="label" tone="mutedForeground">
                {index + 1} / {count}
              </Text>
            )}
            {!reduced && (
              <ActionButton
                label={paused ? "Play" : "Pause"}
                icon={paused ? icons.play : icons.pause}
                onPress={() => act("toggle")}
              />
            )}
          </>
        )}
        <ActionButton label="Close recap" icon={icons.close} onPress={exit} />
      </View>
      {!open ? (
        <View style={styles.middle}>
          <Text>{expired ? "Your recap opens in December." : page.empty}</Text>
        </View>
      ) : summary ? (
        <Summary page={page} />
      ) : (
        <ScrollView
          ref={scroll}
          style={styles.grow}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
        >
          <View {...swipe} style={styles.grow}>
            <Pressable
              accessible={false}
              style={[styles.body, compact && styles.compact]}
              onPressIn={() => act("hold")}
              onPressOut={() => act("release")}
              delayLongPress={280}
              onLongPress={() => act("hold")}
              onPress={(e) =>
                act(e.nativeEvent.pageX < width * 0.36 ? "previous" : "next")
              }
            >
              <View accessible accessibilityLabel={c.label} style={styles.copy}>
                <Text variant="value" tone="secondaryForeground">
                  {c.title}
                </Text>
                <Text
                  adjustsFontSizeToFit={!large}
                  numberOfLines={large ? undefined : 1}
                  minimumFontScale={0.55}
                  variant={large || compact ? "display" : "hero"}
                >
                  {c.value}
                </Text>
                <Text tone="mutedForeground">{c.detail}</Text>
              </View>
              {page.vehicle && (
                <View
                  pointerEvents="none"
                  style={[
                    styles.vehicle,
                    {
                      height: Math.min(
                        width * 0.62,
                        height * (compact ? 0.28 : 0.36),
                        395,
                      ),
                    },
                  ]}
                >
                  <RecapCar
                    vehicle={page.vehicle}
                    shot={c.shot}
                    key={page.vehicle.front.url}
                  />
                </View>
              )}
              <View style={styles.copy}>
                {!!c.facts.length && (
                  <View
                    style={[styles.facts, large && styles.vertical]}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  >
                    {c.facts.map((f) => (
                      <View
                        key={f.name}
                        style={large ? styles.full : styles.grow}
                      >
                        <Text variant="label" tone="mutedForeground">
                          {f.name}
                        </Text>
                        <Text variant="value">{f.value}</Text>
                      </View>
                    ))}
                  </View>
                )}
                {last ? (
                  <View style={styles.awards}>
                    {page.badges
                      .filter((b) => b.earned)
                      .slice(0, 5)
                      .map((b) => (
                        <Artwork key={b.id} name={b.id} small />
                      ))}
                  </View>
                ) : (
                  badge && (
                    <View
                      style={styles.award}
                      accessible
                      accessibilityLabel={badge.label}
                    >
                      <Artwork name={badge.id} small />
                      <View style={styles.grow}>
                        <Text variant="strong">{badge.name}</Text>
                        <Text tone="mutedForeground" variant="label">
                          Earned {badge.earned}
                        </Text>
                      </View>
                    </View>
                  )
                )}
              </View>
            </Pressable>
          </View>
        </ScrollView>
      )}
      {open && (
        <View style={styles.controls}>
          {!summary && (
            <ActionButton
              label="Previous"
              icon={icons.chevronLeft}
              disabled={index === 0}
              onPress={() => act("previous")}
            />
          )}
          <View style={styles.grow}>
            <Button
              label={summary ? "Replay" : "View summary"}
              kind="secondary"
              onPress={() => act(summary ? "replay" : "summary")}
            />
          </View>
          {!summary && (
            <ActionButton
              label={last ? "Replay" : "Next"}
              icon={last ? icons.replay : icons.chevron}
              onPress={() => act(last ? "replay" : "next")}
            />
          )}
        </View>
      )}
    </>
  );
}

export default function RecapScreen() {
  const { car } = useCar();
  const query = useRecap(car.id);
  const router = useRouter();
  const { top, bottom, left, right } = useSafeAreaInsets();
  const palette = usePalette();
  const exit = () => (router.canGoBack() ? router.back() : router.replace("/"));
  return (
    <View
      accessibilityViewIsModal
      onAccessibilityEscape={exit}
      style={[
        styles.grow,
        {
          backgroundColor: palette.background,
          paddingTop: top + space.sm,
          paddingLeft: left,
          paddingRight: right,
          paddingBottom: Math.max(space.md, bottom),
        },
      ]}
    >
      <View style={styles.shell}>
        {!query.data && (
          <View style={styles.end}>
            <ActionButton
              label="Close recap"
              icon={icons.close}
              onPress={exit}
            />
          </View>
        )}
        <QueryView query={query}>
          {(page) => (
            <Review
              key={
                car.id +
                "-" +
                page.year +
                "-" +
                page.chapters.map((c) => c.shot).join()
              }
              page={page}
              exit={exit}
            />
          )}
        </QueryView>
      </View>
    </View>
  );
}
function Album({ badges }: { badges: RecapBadge[] }) {
  const [selected, select] = useState<string | null>(null);
  const palette = usePalette();
  const large = useLargeText();
  return (
    <View style={styles.album}>
      {badges.map((b) => {
        const open = b.id === selected;
        return (
          <Pressable
            key={b.id}
            accessibilityRole="button"
            accessibilityLabel={b.label}
            accessibilityState={{ expanded: open }}
            onPress={() => select(open ? null : b.id)}
            style={({ pressed }) => [
              styles.badge,
              large ? styles.full : styles.half,
              { backgroundColor: palette.card },
              pressed && styles.pressed,
            ]}
          >
            <View style={!b.earned && styles.locked}>
              <Artwork name={b.id} />
            </View>
            <Text variant="strong" style={styles.center}>
              {b.name}
            </Text>
            <Text variant="label" style={styles.center}>
              {b.earned ?? "Not earned"}
            </Text>
            {open ? (
              <>
                <Text variant="value" style={styles.center}>
                  {b.value}
                </Text>
                <Text style={styles.center}>{b.rule}</Text>
              </>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  shell: { flex: 1, width: "100%", maxWidth: 760, alignSelf: "center" },
  title: { flex: 1, paddingLeft: space.md },
  end: { alignItems: "flex-end" },
  middle: { flex: 1, justifyContent: "center", padding: space.xl },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  action: {
    minHeight: 48,
    minWidth: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  progress: {
    flexDirection: "row",
    gap: space.xs,
    paddingHorizontal: space.lg,
  },
  track: {
    flex: 1,
    overflow: "hidden",
    height: 3,
    borderRadius: radius.control,
  },
  fill: { flex: 1, transformOrigin: "left center" },
  copy: { paddingHorizontal: space.xl, gap: space.sm },
  content: { flexGrow: 1 },
  body: {
    flex: 1,
    justifyContent: "space-evenly",
    paddingVertical: space.lg,
    gap: space.md,
  },
  compact: { paddingVertical: space.xs, gap: space.sm },
  vehicle: { width: "100%", justifyContent: "center" },
  small: { width: 48, height: 48 },
  awards: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: space.sm,
  },
  award: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    marginTop: space.sm,
  },
  facts: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    rowGap: space.md,
    columnGap: space.sm,
  },
  vertical: { flexDirection: "column" },
  full: { width: "100%" },
  half: { width: "48%" },
  heading: { marginTop: space.lg },
  album: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    rowGap: space.md,
  },
  badge: {
    alignItems: "center",
    gap: space.xs,
    padding: space.md,
    borderRadius: radius.card,
    borderCurve: "continuous",
    minHeight: 48,
    minWidth: 48,
  },
  medal: { width: 96, height: 96 },
  center: { textAlign: "center" },
  pressed: { opacity: 0.6 },
  locked: { opacity: 0.48 },
  month: { gap: space.xs },
});
