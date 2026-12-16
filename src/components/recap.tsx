"use client";

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  X,
  LayoutGrid,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { RecapPage, RecapBadge } from "@/lib/app/contract";
import { cn } from "@/lib/utils";
import {
  chapterAward,
  chapterDuration,
  initialPlayback,
  storyAction,
  swipeDirection,
  type Action,
} from "../../shared/recap-story";
import { RecapCar } from "./recap-car";
import styles from "./recap.module.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(change: () => void) {
  const setting = window.matchMedia(motionQuery);
  setting.addEventListener("change", change);
  return () => setting.removeEventListener("change", change);
}

function Summary({ page }: { page: RecapPage }) {
  return (
    <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-6 pb-10">
      <h2 className="text-3xl font-medium tracking-tight">{page.collection}</h2>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        Select a badge to see its rule and your result.
      </p>
      <Collection badges={page.badges} />
      <div className="mt-10 grid grid-cols-2 gap-5">
        {page.chapters.slice(0, -1).map((c) => (
          <div key={c.shot}>
            <p className="text-sm text-muted-foreground">{c.title}</p>
            <p className="mt-1 text-xl font-medium wrap-anywhere">{c.value}</p>
          </div>
        ))}
      </div>
      {page.months.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-medium">Month by month</h2>
          <ol className="mt-4 divide-y divide-border">
            {page.months.map((row) => (
              <li
                key={row.name}
                className="grid grid-cols-2 items-center gap-2 py-4 text-sm tabular sm:grid-cols-4"
              >
                <span className="font-medium">{row.name}</span>
                <span className="text-right">{row.distance}</span>
                <span className="text-muted-foreground sm:text-right">
                  {row.drives}
                </span>
                <span className="text-right text-muted-foreground">
                  {row.energy} added
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <p className="mt-6 text-sm text-muted-foreground">{page.subtitle}</p>
    </div>
  );
}

export function Recap({ page, home }: { page: RecapPage; home: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const slide = useRef<HTMLDivElement>(null);
  const gesture = useRef<{
    x: number;
    y: number;
    at: number;
    id: number;
  } | null>(null);
  const wheel = useRef(0);
  const [state, setState] = useState(initialPlayback);
  const [closed, close] = useState(false);
  const router = useRouter();
  const systemReduced = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
  const reduced = systemReduced || !page.animate;
  const { index, paused, summary, held } = state;
  const count = page.chapters.length;
  const chapter = page.chapters[index];
  const badge = chapter && chapterAward(chapter.shot, page.badges);
  const running = !closed && !paused && !summary && !held && !reduced;
  const last = index === count - 1;
  const act = (action: Action) =>
    setState((s) => storyAction(s, action, count));
  const exit = () => router.replace(home, { scroll: false });
  const dismiss = () => (summary ? act("return") : exit());
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    const visibility = () => {
      if (document.hidden) setState((s) => storyAction(s, "pause", count));
      close(Date.now() >= page.endsAt);
    };
    const timer = setInterval(() => close(Date.now() >= page.endsAt), 30000);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      node?.close();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [count, page.endsAt]);
  useEffect(() => {
    slide.current?.scrollTo(0, 0);
  }, [index]);
  return (
    <dialog
      aria-label={`${page.year} recap`}
      ref={dialog}
      className={styles.dialog}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onKeyDown={(e) => {
        if (summary || !chapter || closed) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          act(e.key === "ArrowRight" ? "next" : "previous");
        } else if (
          e.key === " " &&
          !reduced &&
          !(e.target instanceof HTMLButtonElement)
        ) {
          e.preventDefault();
          act("toggle");
        }
      }}
    >
      <div className={styles.shell}>
        {chapter && !summary && !closed && (
          <div className="mx-4 flex h-[3px] shrink-0 gap-1" aria-hidden>
            {page.chapters.map((c, i) => (
              <div
                key={c.shot}
                className={cn(
                  "flex-1 overflow-hidden rounded-full",
                  i < index || (i === index && reduced)
                    ? "bg-current"
                    : "bg-white/20",
                )}
              >
                {i === index && !reduced && (
                  <div
                    className={styles.fill}
                    style={{
                      animationDuration: chapterDuration + "ms",
                      animationPlayState: running ? "running" : "paused",
                    }}
                    onAnimationEnd={() => {
                      if (running) act("next");
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
        <div className="mx-2 mt-1 flex shrink-0 items-center gap-1">
          {summary && (
            <button
              type="button"
              className={styles.control}
              aria-label="Back to story"
              onClick={() => act("return")}
            >
              <ChevronLeft />
            </button>
          )}
          <h1 className="mr-auto min-w-0 truncate pl-3 text-base font-medium">
            {page.title}
          </h1>
          {chapter && !summary && !closed && (
            <>
              <span className="px-1 text-sm text-muted-foreground tabular">
                {index + 1} / {count}
              </span>
              {!reduced && (
                <button
                  type="button"
                  aria-label={paused ? "Play" : "Pause"}
                  className={styles.control}
                  onClick={() => act("toggle")}
                >
                  {paused ? (
                    <Play size={18} fill="currentColor" />
                  ) : (
                    <Pause size={18} fill="currentColor" />
                  )}
                </button>
              )}
            </>
          )}
          <button
            className={styles.control}
            aria-label="Close recap"
            onClick={exit}
          >
            <X size={22} />
          </button>
        </div>
        {closed || !chapter ? (
          <p className="m-auto p-6 text-center text-xl">
            {closed ? "Your recap opens in December." : page.empty}
          </p>
        ) : summary ? (
          <Summary page={page} />
        ) : (
          <div
            ref={slide}
            className={cn(styles.slide, "touch-pan-y select-none")}
            onWheel={(e) => {
              const box = e.currentTarget;
              if (
                box.scrollHeight > box.clientHeight + 1 ||
                Math.abs(e.deltaY) < 24 ||
                performance.now() - wheel.current < 700
              )
                return;
              wheel.current = performance.now();
              act(e.deltaY > 0 ? "next" : "previous");
            }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              gesture.current = {
                x: e.clientX,
                y: e.clientY,
                at: performance.now(),
                id: e.pointerId,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
              act("hold");
            }}
            onPointerCancel={() => {
              gesture.current = null;
              act("release");
            }}
            onPointerUp={(e) => {
              const g = gesture.current;
              if (!g || g.id !== e.pointerId) return;
              gesture.current = null;
              const dx = e.clientX - g.x,
                dy = e.clientY - g.y;
              const delta = swipeDirection(dx, dy);
              const box = e.currentTarget.getBoundingClientRect();
              if (delta) act(delta > 0 ? "next" : "previous");
              else if (
                performance.now() - g.at < 320 &&
                Math.hypot(dx, dy) < 16
              )
                act(
                  e.clientX < box.left + box.width * 0.36 ? "previous" : "next",
                );
              else act("release");
            }}
          >
            <div className={styles.inner} style={{ touchAction: "pan-y" }}>
              <div
                key={chapter.shot}
                className={cn("px-6 sm:px-10", !reduced && styles.enter)}
                aria-live={running ? "off" : "polite"}
              >
                <span className="sr-only">{chapter.label}</span>
                <div aria-hidden>
                  <h2 className="text-xl font-medium tracking-tight text-secondary-foreground sm:text-2xl">
                    {chapter.title}
                  </h2>
                  <p className={cn("mt-2 tabular", styles.stat)}>
                    {chapter.value}
                  </p>
                  <p className="mt-3 max-w-lg text-base text-muted-foreground">
                    {chapter.detail}
                  </p>
                </div>
              </div>
              {page.vehicle && (
                <div className={cn(styles.car, "pointer-events-none")}>
                  <RecapCar
                    vehicle={page.vehicle}
                    shot={chapter.shot}
                    key={page.vehicle.front.url}
                  />
                </div>
              )}
              <div
                key={"facts" + index}
                className={cn("px-6 sm:px-10", !reduced && styles.enter)}
                aria-hidden
              >
                {!!chapter.facts.length && (
                  <dl
                    className={cn(
                      "grid gap-x-3 gap-y-3",
                      chapter.facts.length === 3
                        ? "grid-cols-3"
                        : "grid-cols-2",
                    )}
                  >
                    {chapter.facts.map((f) => (
                      <div key={f.name}>
                        <dt className="text-sm text-muted-foreground">
                          {f.name}
                        </dt>
                        <dd className="mt-1 text-xl font-medium tracking-tight wrap-anywhere tabular sm:text-2xl">
                          {f.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {last ? (
                  <div className="flex flex-wrap justify-center gap-1">
                    {page.badges
                      .filter((b) => b.earned)
                      .slice(0, 7)
                      .map((b) => (
                        <Image
                          key={b.id}
                          alt=""
                          src={`/recap/${b.id}.webp`}
                          unoptimized
                          width={64}
                          height={64}
                          className="w-[16%] max-w-16"
                        />
                      ))}
                  </div>
                ) : (
                  badge && (
                    <div className="mt-5 flex items-center gap-3">
                      <Image
                        src={`/recap/${badge.id}.webp`}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                      />
                      <div>
                        <p className="font-medium">{badge.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Earned {badge.earned}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
        {chapter && !closed && (
          <div className="mx-3 flex shrink-0 items-center gap-3 pt-2 pb-1">
            {!summary && (
              <button
                type="button"
                className={styles.control}
                aria-label="Previous"
                disabled={index === 0}
                onClick={() => act("previous")}
              >
                <ChevronLeft size={23} />
              </button>
            )}
            <button
              type="button"
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-medium hover:bg-white/15"
              onClick={() => act(summary ? "replay" : "summary")}
            >
              {summary ? (
                <>
                  <RotateCcw size={17} />
                  Replay
                </>
              ) : (
                <>
                  <LayoutGrid size={16} />
                  View summary
                </>
              )}
            </button>
            {!summary && (
              <button
                type="button"
                aria-label={last ? "Replay" : "Next"}
                className={styles.control}
                onClick={() => act(last ? "replay" : "next")}
              >
                {last ? <RotateCcw size={19} /> : <ChevronRight size={23} />}
              </button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
function Collection({ badges }: { badges: RecapBadge[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const current = badges.find((b) => b.id === selected);
  return (
    <div className="mt-4 grid grid-cols-3 gap-x-1 gap-y-3 sm:grid-cols-6 sm:gap-3">
      {badges.map((b, i) => {
        const show =
          current &&
          Math.floor(i / 3) === Math.floor(badges.indexOf(current) / 3) &&
          i % 3 === 2;
        return (
          <div key={b.id} className="contents">
            <button
              type="button"
              aria-label={b.label}
              aria-expanded={current === b}
              onClick={() => setSelected(current === b ? null : b.id)}
              className={cn(
                "flex min-w-0 flex-col items-center rounded-xl px-1 py-3 text-center transition-tesla hover:bg-accent",
                current === b && "bg-card ring-2 ring-foreground",
              )}
            >
              <Image
                src={`/recap/${b.id}.webp`}
                width={112}
                height={112}
                unoptimized
                alt=""
                className={cn(
                  "mb-2 w-full max-w-28",
                  !b.earned && "opacity-60 grayscale",
                )}
              />
              <span className="text-sm font-medium wrap-anywhere">
                {b.name}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                {b.earned ?? "Not earned"}
              </span>
            </button>
            {show && (
              <div className="col-span-full rounded-xl bg-card p-5 sm:hidden">
                <BadgeDetail badge={current} />
              </div>
            )}
            {current &&
              i % 6 === 5 &&
              Math.floor(i / 6) === Math.floor(badges.indexOf(current) / 6) && (
                <div className="col-span-full hidden rounded-xl bg-card p-5 sm:block">
                  <BadgeDetail badge={current} />
                </div>
              )}
          </div>
        );
      })}
    </div>
  );
}
function BadgeDetail({ badge }: { badge: RecapBadge }) {
  return (
    <>
      <h3 className="font-medium">
        {badge.name} · {badge.value}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{badge.rule}</p>
    </>
  );
}
