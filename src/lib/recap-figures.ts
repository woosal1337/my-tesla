import { localParts } from "./date-format";
import type { RecapInput } from "./recap-sql";

const goals = {
  road: 1000,
  summit: 200,
  days: 30,
  loop: 20,
  weekend: 8,
  dawn: 5,
  owl: 1,
  compass: 5,
  city: 4,
  climb: 5000,
  regen: 1,
  charger: 1,
  pulse: 100,
  plug: 10,
  network: 3,
  range: 1000,
  update: 2,
  year: 12,
};
export type Award = keyof typeof goals;

function tally() {
  const scores = new Map<Award, { at: Date | null; value: number }>();
  function mark(id: Award, at: Date, value: number) {
    const prior = scores.get(id);
    scores.set(id, {
      at: prior?.at ?? (value >= goals[id] ? at : null),
      value,
    });
  }
  return { mark, scores };
}
function increment(map: Map<string, number>, key: string) {
  const next = (map.get(key) ?? 0) + 1;
  map.set(key, next);
  return next;
}
function median(values: (number | null)[]) {
  const sorted = values.filter((v) => v !== null).sort((a, b) => a - b);
  const n = sorted.length;
  return n
    ? (sorted[Math.floor(n / 2)] + sorted[Math.floor((n - 1) / 2)]) / 2
    : null;
}
export function recapFigures(
  { drives, charges, updates, recovery }: RecapInput,
  timeZone: string,
) {
  const { mark, scores } = tally();
  const months = Array.from({ length: 12 }, () => ({
    km: 0,
    count: 0,
    added: 0,
    charges: 0,
  }));
  const dates = new Map<number, { at: Date; km: number }>();
  const routes = new Map<string, number>();
  const places = new Set<string>(),
    cities = new Set<string>(),
    active = new Set<number>(),
    weekends = new Set<number>();
  const hours = Array<number>(24).fill(0);
  const returned = new Map(recovery.map((r) => [r.id, r.kwh]));
  let early = 0,
    km = 0,
    minutes = 0,
    up = 0,
    down = 0,
    climbs = 0,
    descents = 0,
    recovered = 0,
    coverage = 0,
    used = 0,
    measured = 0;
  let longest: RecapInput["drives"][number] | null = null;
  let cold: number | null = null,
    warm: number | null = null;
  for (const d of drives) {
    const { at } = d;
    const { month, day, hour, weekday } = localParts(at, timeZone);
    const key = month * 100 + day;
    const daily = dates.get(key) ?? { at, km: 0 };
    const distance = d.km ?? 0;
    daily.km += distance;
    dates.set(key, daily);
    active.add(month);
    const bucket = months[month - 1];
    bucket.km += distance;
    bucket.count++;
    hours[hour]++;
    km += distance;
    minutes += d.minutes ?? 0;
    if (d.km !== null && (!longest || distance > (longest.km ?? 0)))
      longest = d;
    if (weekday === 0 || weekday === 6) weekends.add(key);
    if (hour >= 5 && hour < 9) early++;
    if (d.up !== null) {
      up += d.up;
      climbs++;
    }
    if (d.down !== null) {
      down += d.down;
      descents++;
    }
    if (d.used !== null && distance > 0) {
      used += d.used;
      measured += distance;
    }
    if (d.temperature !== null) {
      cold = cold === null ? d.temperature : Math.min(cold, d.temperature);
      warm = warm === null ? d.temperature : Math.max(warm, d.temperature);
    }
    if (returned.has(d.id)) {
      recovered += returned.get(d.id) ?? 0;
      coverage++;
    }
    if (d.city) cities.add(d.city);
    if (d.destination) places.add(d.destination);
    if (
      d.origin &&
      d.destination &&
      d.destination !== d.origin &&
      distance >= 1
    ) {
      const n = increment(routes, d.origin + ">" + d.destination);
      if (n > (scores.get("loop")?.value ?? 0)) mark("loop", at, n);
    }
    mark("days", at, dates.size);
    mark("weekend", at, weekends.size);
    mark("dawn", at, early);
    mark("compass", at, places.size);
    mark("city", at, cities.size);
    mark("year", at, active.size);
    if (climbs) mark("climb", at, up);
    if (coverage) mark("regen", at, recovered);
    if (d.km !== null) {
      mark("road", at, km);
      mark("summit", at, longest?.km ?? 0);
    }
  }
  const sites = new Set<string>();
  let tesla = 0,
    night = 0,
    ac = 0,
    dc = 0,
    added = 0,
    acKwh = 0,
    dcKwh = 0,
    teslaKwh = 0,
    cost = 0,
    priced = 0,
    estimated = 0,
    gain = 0,
    complete = true,
    chargeMinutes = 0;
  let biggest: RecapInput["charges"][number] | null = null;
  for (const c of charges) {
    const { month, hour } = localParts(c.at, timeZone);
    const bucket = months[month - 1];
    bucket.added += c.added;
    bucket.charges++;
    added += c.added;
    if (c.cost !== null) {
      cost += c.cost;
      priced++;
      if (c.estimated) estimated++;
    }
    if (c.gain !== null && c.gain >= 0) gain += c.gain;
    else complete = false;
    if (c.fast === false) {
      ac++;
      acKwh += c.added;
    }
    if (c.fast === true) {
      dc++;
      dcKwh += c.added;
    }
    if (c.tesla) {
      tesla++;
      teslaKwh += c.added;
      if (hour === 23 || hour < 7) night++;
      if (c.site) sites.add(c.site);
    }
    chargeMinutes += c.minutes ?? 0;
    if (!biggest || c.added > biggest.added) biggest = c;
    mark("network", c.at, sites.size);
    mark("owl", c.at, night);
    mark("charger", c.at, tesla);
    mark("plug", c.at, ac);
    mark("pulse", c.at, added);
    if (complete) mark("range", c.at, gain);
  }
  if (!complete) scores.delete("range");
  updates.forEach((u, i) => mark("update", u.at, i + 1));
  const peak = Array.from(dates.values()).reduce<{
    at: Date;
    km: number;
  } | null>((a, b) => (b.km > (a?.km ?? 0) ? b : a), null);
  return {
    scores,
    months,
    peak,
    km,
    minutes,
    up: climbs ? up : null,
    down: descents ? down : null,
    recovered,
    coverage,
    used,
    measured,
    cold,
    warm,
    longest,
    activeDays: dates.size,
    early,
    hour: hours.indexOf(Math.max(...hours)),
    starts: Math.max(...hours),
    places: places.size,
    cities: cities.size,
    tesla,
    night,
    ac,
    dc,
    added,
    acKwh,
    dcKwh,
    teslaKwh,
    cost,
    priced,
    estimated,
    gain: complete && charges.length ? gain : null,
    chargeMinutes,
    biggest,
    typical: median(drives.map((d) => d.km)),
    endLevel: median(charges.map((c) => c.level)),
  };
}
