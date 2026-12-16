import { recapOffer } from "../recap-season";
import { assessBatteryLevel, assessTire } from "../assessment";
import type { Formatter } from "../format";
import { historyText } from "../history/changes";
import type { HistoryEvent } from "../history/store";
import {
  batteryCapacity,
  buildTimeline,
  type CapacityPoint,
} from "../insights";
import type { LiveFeed } from "../live/live";
import { liveNotices, liveTiles } from "../live/tiles";
import type { VisitedPlace } from "../places-data";
import type { Preferences } from "../preferences";
import type { Car, CarSnapshot, Charge, Drive } from "../queries";
import type { DriveTotals } from "../stats-data";
import { statsTotals } from "../stats-figures";
import type { DayRecords } from "../timeline-data";
import { dayLegend } from "../timeline-view";
import { leakWarning, type SlowLeak } from "../tire-leak";
import {
  activityLabel,
  batteryCaption,
  batteryTone,
  carActivity,
  coldBatteryText,
  liveActivity,
  ongoingText,
  unknownPlace,
  variantLine,
} from "../vehicle";
import type {
  AppDayStrip,
  AppValue,
  CarImageFrame,
  LiveIcon,
  OverviewCallout,
  OverviewMenuRow,
  OverviewPage,
  PeriodId,
} from "./contract";
import { periodLabel } from "./panels";
import { placesSummary } from "./places";
import { appStat, appValue, statsWithValue } from "./values";

export type OverviewInput = {
  car: Car;
  image: string | null;
  imageFrame: CarImageFrame | null;
  snapshot: CarSnapshot;
  lastDrive: Drive | null;
  lastCharge: Charge | null;
  today: (DayRecords & { start: Date; end: Date }) | null;
  live: LiveFeed | null;
  leaks: SlowLeak[];
  history: HistoryEvent[] | null;
  show: Preferences["overview"];
  showMaps: boolean;
  capacity: CapacityPoint[];
  driven: DriveTotals;
  visited: VisitedPlace[];
  period: PeriodId;
};

const batteryCalloutTones = {
  charge: "charge",
  low: "warning",
  normal: "normal",
} as const;

function joined(parts: (string | null | false | undefined)[]): string | null {
  const kept = parts.filter((part): part is string => Boolean(part));
  return kept.length ? kept.join(" · ") : null;
}

function historyIcon(event: HistoryEvent): LiveIcon {
  if (event.kind === "locked") return event.value ? "lock" : "lock-open";
  return event.value ? "shield" : "shield-off";
}

export function dayStrip(
  today: NonNullable<OverviewInput["today"]>,
  f: Formatter,
  now: Date,
): AppDayStrip {
  const start = today.start.getTime();
  const total = today.end.getTime() - start;
  const share = (date: Date) => (date.getTime() - start) / total;
  return {
    segments: buildTimeline({ ...today, now }).map((segment) => ({
      kind: segment.kind,
      start: share(segment.start),
      end: share(segment.end),
    })),
    now: Math.min(1, Math.max(0, share(now))),
    hours: [0, 6, 12, 18, 24].map((hour) => f.hour(hour)),
    legend: dayLegend(today, now),
  };
}

function lastDriveLine(drive: Drive | null, f: Formatter, now: Date): string {
  if (!drive) return "No drive yet";
  return `${drive.from} → ${drive.to} · ${f.distance(drive.distanceKm)} · ${f.duration(drive.durationMin)} · ${f.day(drive.startAt, now)} ${f.clock(drive.startAt)}`;
}

function lastChargeLine(
  charge: Charge | null,
  f: Formatter,
  now: Date,
): string {
  if (!charge) return "No charge yet";
  const done = charge.endAt
    ? `+${f.energy(charge.energyAddedKwh)} · ${charge.startLevel ?? "—"}% → ${charge.endLevel ?? "—"}%`
    : `${ongoingText} since ${f.clock(charge.startAt)}`;
  return `${charge.place} · ${done} · ${f.day(charge.startAt, now)}`;
}

function parkedAt(
  drive: Drive | null,
  charge: Charge | null,
  f: Formatter,
  now: Date,
): { place: string | null; since: string | null } {
  const place = drive?.to ?? charge?.place ?? null;
  return {
    place: place === unknownPlace ? null : place,
    since: drive ? parkedSince(drive.endAt, f, now) : null,
  };
}

function parkedSince(endAt: Date, f: Formatter, now: Date): string {
  const minutes = Math.max(0, (now.getTime() - endAt.getTime()) / 60000);
  return `Parked since ${f.dayInline(endAt, now)} at ${f.clock(endAt)} · ${f.span(minutes)}`;
}

function tireValue(
  tire: SlowLeak["tire"],
  bar: number,
  leaks: SlowLeak[],
  f: Formatter,
  outsideCelsius: number | null,
): AppValue {
  return appValue(
    f.pressure(bar),
    assessTire(tire, bar, leaks, f, outsideCelsius),
  );
}

export function overviewPage(
  input: OverviewInput,
  f: Formatter,
  now: Date,
): OverviewPage {
  const { car, snapshot, live, show } = input;
  const liveNow = live?.connected ? live.view : null;
  const chargingNow =
    liveNow?.charging.state === "Charging" ? liveNow.charging : null;
  const current = liveActivity(liveNow?.state ?? null) ?? carActivity(snapshot);
  const activity = activityLabel(current);
  const driving = current === "driving" || snapshot.driving;
  const lastSeen = snapshot.positionAt ?? snapshot.stateSince;
  const charging = snapshot.charging || chargingNow !== null;
  const hasData =
    snapshot.batteryLevel !== null || snapshot.positionAt !== null;
  const liveCard = hasData && show.live ? live : null;
  const range = f.distanceValue(snapshot.rangeKm);
  const tires = liveNow?.tires ?? snapshot.tires;
  const hasPosition = snapshot.latitude !== null && snapshot.longitude !== null;
  const batteryText =
    snapshot.batteryLevel === null ? null : `${snapshot.batteryLevel}%`;
  const rangeText =
    range === null
      ? null
      : `${f.number(Math.round(range))} ${f.units.distance}`;
  const showLocation =
    hasData && show.location && input.showMaps && hasPosition;
  const parked = driving
    ? { place: null, since: null }
    : parkedAt(input.lastDrive, input.lastCharge, f, now);
  const odometer = f.distanceValue(snapshot.odometerKm);
  const odometerText =
    odometer === null
      ? "—"
      : `${f.number(Math.round(odometer))} ${f.units.distance}`;
  const seenText = lastSeen
    ? `Last seen ${f.dayInline(lastSeen, now)} at ${f.clock(lastSeen)}`
    : "Never seen";
  const caption = batteryCaption({
    level: snapshot.batteryLevel,
    usableLevel: snapshot.usableBatteryLevel,
    charging,
    limitPercent: chargingNow?.limitPercent,
  });
  const tiles = liveNow && live?.hasValues ? liveTiles(liveNow, f) : [];
  const powerText =
    chargingNow?.powerKw === null || chargingNow?.powerKw === undefined
      ? null
      : `${f.number(chargingNow.powerKw, 1)} kW`;
  const chargeText = chargingNow
    ? joined([
        powerText,
        chargingNow.limitPercent === null
          ? null
          : `to ${Math.round(chargingNow.limitPercent)}%`,
      ])
    : null;
  const lockCallout: OverviewCallout[] =
    liveNow && liveNow.locked !== null
      ? [
          {
            key: "lock",
            side: "top",
            label: "Security",
            value:
              joined([
                liveNow.locked ? "Locked" : "Unlocked",
                liveNow.sentryMode === true && "Sentry Mode on",
              ]) ?? "—",
            tone: liveNow.locked ? "normal" : "warning",
          },
        ]
      : [];
  const callouts: OverviewCallout[] = hasData
    ? [
        {
          key: "battery",
          side: "left",
          label: "Battery",
          value: joined([batteryText, rangeText]) ?? "—",
          tone: batteryCalloutTones[
            batteryTone(snapshot.batteryLevel, charging)
          ],
        },
        ...lockCallout,
        chargeText
          ? {
              key: "charging",
              side: "right",
              label: "Charging",
              value: chargeText,
              tone: "charge",
            }
          : liveNow?.charging.pluggedIn
            ? {
                key: "plug",
                side: "right",
                label: "Charge port",
                value: "Plugged in",
                tone: "normal",
              }
            : {
                key: "odometer",
                side: "right",
                label: "Odometer",
                value: odometerText,
                tone: "normal",
              },
      ]
    : [];
  const stageTiles = new Set(
    callouts.map((callout) =>
      callout.key === "plug" ? "charging" : callout.key,
    ),
  );
  const statusTiles = tiles.filter(
    (tile) => !stageTiles.has(tile.key) && tile.title !== activity.label,
  );
  const estimate = batteryCapacity(input.capacity);
  const health = estimate?.healthPercent ?? null;
  const { whPerKm, distanceTotal } = statsTotals(input.driven, null, f);
  const statusSummary = statusTiles.length
    ? statusTiles
        .slice(0, 3)
        .map((tile) => tile.title)
        .join(" · ")
    : tiles.length
      ? null
      : "No live values yet";
  const menu: OverviewMenuRow[] = [
    {
      key: "drives",
      title: "Drives",
      subtitle: show.recent ? lastDriveLine(input.lastDrive, f, now) : null,
    },
    {
      key: "charging",
      title: "Charging",
      subtitle: show.recent ? lastChargeLine(input.lastCharge, f, now) : null,
    },
    {
      key: "battery",
      title: "Battery",
      subtitle:
        joined([
          coldBatteryText({
            level: snapshot.batteryLevel,
            usableLevel: snapshot.usableBatteryLevel,
          }),
          health !== null && `Health ${f.number(health, 1)}%`,
          estimate && `Capacity ${f.number(estimate.nowKwh, 1)} kWh`,
        ]) ?? "No long charge yet",
    },
    {
      key: "stats",
      title: "Stats",
      subtitle: joined([
        periodLabel(input.period),
        input.driven.drives
          ? `${f.number(distanceTotal)} ${f.units.distance}`
          : "No drive",
        whPerKm !== null && f.efficiency(whPerKm),
      ]),
    },
    {
      key: "places",
      title: "Places",
      subtitle: placesSummary(input.visited, input.period),
    },
    ...(showLocation
      ? [
          {
            key: "location" as const,
            title: "Location",
            subtitle: parked.place || "Map and Open in Maps",
          },
        ]
      : []),
    ...(live
      ? [
          {
            key: "status" as const,
            title: "Status",
            subtitle: liveCard ? statusSummary : null,
          },
        ]
      : []),
    { key: "settings", title: "Settings", subtitle: null },
  ];
  return {
    recap: recapOffer(now, f.timeZone),
    car: {
      id: car.id,
      name: car.name,
      variant: variantLine(car),
      image: show.render ? input.image : null,
      imageFrame: show.render ? input.imageFrame : null,
    },
    activity: {
      label: activity.label,
      tone: activity.tone,
      updated: `Updated ${f.relative(lastSeen, now).toLowerCase()}`,
    },
    callouts,
    menu,
    empty: hasData
      ? null
      : `TeslaMate fills this page after ${car.name} wakes up and sends its first position.`,
    battery: hasData
      ? {
          level: snapshot.batteryLevel,
          usable: snapshot.usableBatteryLevel,
          value: appValue(
            snapshot.batteryLevel === null ? "—" : `${snapshot.batteryLevel}%`,
            assessBatteryLevel(snapshot.batteryLevel, charging),
          ),
          range: rangeText ?? "—",
          caption,
          tone: batteryTone(snapshot.batteryLevel, charging),
          fullAt: chargingNow?.fullAt?.toISOString() ?? null,
        }
      : null,
    stats: hasData
      ? statsWithValue([
          appStat("Odometer", odometerText),
          appStat("Outside", f.temperature(snapshot.outsideTemp)),
          appStat("Cabin", f.temperature(snapshot.insideTemp), {
            detail:
              snapshot.climateOn === null
                ? null
                : snapshot.climateOn
                  ? "Climate on"
                  : "Climate off",
          }),
          appStat("Software", snapshot.softwareVersion ?? "—"),
        ])
      : [],
    live: liveCard
      ? {
          connected: liveCard.connected,
          tiles: tiles.map((tile) => ({
            ...tile,
            fullAt: tile.fullAt?.toISOString() ?? null,
          })),
          notices: liveNotices(liveCard),
          empty: liveCard.hasValues
            ? null
            : `No live values yet. TeslaMate sends them when ${car.name} is online.`,
        }
      : null,
    history:
      show.live && input.history
        ? input.history.map((event) => ({
            key: `${event.kind}-${event.at}`,
            icon: historyIcon(event),
            title: historyText(event),
            when: `${f.day(new Date(event.at), now)} ${f.clock(new Date(event.at))}`,
            tone:
              event.kind === "locked" && !event.value ? "warning" : "normal",
          }))
        : null,
    today:
      hasData && show.today && input.today
        ? dayStrip(input.today, f, now)
        : null,
    tires:
      hasData && show.tires && tires
        ? {
            frontLeft: tireValue(
              "frontLeft",
              tires.frontLeft,
              input.leaks,
              f,
              snapshot.outsideTemp,
            ),
            frontRight: tireValue(
              "frontRight",
              tires.frontRight,
              input.leaks,
              f,
              snapshot.outsideTemp,
            ),
            rearLeft: tireValue(
              "rearLeft",
              tires.rearLeft,
              input.leaks,
              f,
              snapshot.outsideTemp,
            ),
            rearRight: tireValue(
              "rearRight",
              tires.rearRight,
              input.leaks,
              f,
              snapshot.outsideTemp,
            ),
            warnings: input.leaks.map((leak) =>
              leakWarning(leak, (bar) => f.pressure(bar)),
            ),
          }
        : null,
    location: showLocation
      ? {
          latitude: snapshot.latitude ?? 0,
          longitude: snapshot.longitude ?? 0,
          lastSeen: seenText,
          ...parked,
        }
      : null,
  };
}
