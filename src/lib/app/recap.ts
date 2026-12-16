import { batteryCapacity } from "../insights";
import type { Formatter } from "../format";
import { recapFigures, type Award } from "../recap-figures";
import type { RecapInput } from "../recap-sql";
import { monthName } from "../year-review";
import type {
  RecapOffer,
  RecapVehicle,
  RecapPage,
  RecapChapter,
  RecapBadge,
} from "./contract";
import { spokenLabel } from "./spoken";

type Figures = ReturnType<typeof recapFigures>;

function collection(x: Figures, f: Formatter, range: string) {
  const distance = (km: number) =>
    f.units.distance === "km"
      ? f.distance(km)
      : f.number(f.distanceValue(km) ?? 0, 2) + " mi";
  const rules: [Award, string, string, (n: number) => string][] = [
    ["road", "Open Road", `Travel ${distance(1000)} in total.`, f.distance],
    ["summit", "Long Haul", `Cover ${distance(200)} in one drive.`, f.distance],
    ["days", "Regular", "Drive on 30 different days.", f.number],
    [
      "loop",
      "Familiar Roads",
      `Complete the same route 20 times in one direction. Each drive must cover at least ${distance(1)}.`,
      f.number,
    ],
    ["weekend", "Weekender", "Drive on eight Saturdays or Sundays.", f.number],
    [
      "dawn",
      "Early Bird",
      `Start five drives from ${f.hour(5)} to before ${f.hour(9)}.`,
      f.number,
    ],
    [
      "owl",
      "Night Owl",
      `Start a Tesla fast charge from ${f.hour(23)} to before ${f.hour(7)}.`,
      f.number,
    ],
    [
      "compass",
      "Explorer",
      "Finish drives at five known destinations.",
      f.number,
    ],
    [
      "city",
      "City Lights",
      "Finish drives in four different cities.",
      f.number,
    ],
    [
      "climb",
      "High Country",
      `Climb ${f.elevation(5000)} in total.`,
      f.elevation,
    ],
    [
      "regen",
      "Second Wind",
      "Recover 1 kWh through regenerative braking.",
      f.energyFine,
    ],
    [
      "charger",
      "Charge Stop",
      "Complete a fast charge with a confirmed Tesla charger.",
      f.number,
    ],
    ["pulse", "Power Bank", "Add 100 kWh to the battery.", f.energyFine],
    ["plug", "Plugged In", "Complete ten AC charges.", f.number],
    [
      "network",
      "On the Grid",
      "Visit three distinct Tesla fast charging sites.",
      f.number,
    ],
    [
      "range",
      "Range Finder",
      `Add ${distance(1000)} of ${range} range across charges.`,
      f.distance,
    ],
    ["update", "New Code", "Complete two software updates.", f.number],
    [
      "year",
      "Full Circle",
      "Record a drive in each of the twelve months.",
      f.number,
    ],
  ];
  return rules
    .map(([id, name, rule, format]): RecapBadge => {
      const score = x.scores.get(id);
      const earned = score?.at ? f.date(score.at) : null;
      const value = score ? format(score.value) : "—";
      return {
        id,
        name,
        rule,
        earned,
        value,
        label: spokenLabel([
          name,
          earned ? `Earned ${earned}` : "Not earned",
          value,
          rule,
        ]),
      };
    })
    .sort((a, b) => Number(!!b.earned) - Number(!!a.earned));
}

export function recapPage(
  input: RecapInput,
  offer: RecapOffer,
  carName: string,
  f: Formatter,
  now: Date,
  range: "rated" | "ideal",
  vehicle: RecapVehicle | null = null,
): RecapPage {
  const { drives, charges, updates } = input;
  const x = recapFigures(input, f.timeZone);
  const { year, endsAt } = offer;
  const chapters: RecapChapter[] = [];
  const chapter = (
    shot: RecapChapter["shot"],
    title: string,
    value: string,
    detail: string,
    rows: [string, string][],
  ) => {
    const facts = rows
      .filter(([, v]) => v !== "—")
      .map(([name, value]) => ({ name, value }));
    chapters.push({
      shot,
      title,
      value,
      detail,
      facts,
      label: spokenLabel([
        title,
        value,
        detail,
        ...facts.flatMap((r) => [r.name, r.value]),
      ]),
    });
  };
  const n = f.number,
    dist = f.distance,
    energy = f.energy;
  const count = (v: number, unit: string, plural = unit + "s") =>
    `${n(v)} ${v === 1 ? unit : plural}`;
  const months = x.months.flatMap((m, index) => {
    if (!m.count && !m.charges) return [];
    const name = monthName(new Date(Date.UTC(year, index, 15)), f.timeZone);
    const distance = dist(m.km),
      energy = f.energy(m.added),
      drives = count(m.count, "drive");
    return [
      {
        name,
        distance,
        energy,
        drives,
        label: spokenLabel([name, distance, drives, energy + " added"]),
      },
    ];
  });
  const clock = f.timeZone.replaceAll("_", " ");
  if (drives.length) {
    const best = x.months.reduce((a, b) => (b.km > a.km ? b : a));
    const name = monthName(
      new Date(Date.UTC(year, x.months.indexOf(best), 15)),
      f.timeZone,
    );
    chapter(
      "travel",
      "On the road",
      dist(x.km),
      `${count(drives.length, "drive")} across ${count(x.activeDays, "day")} with ${carName}.`,
      [
        ["Time on the road", f.duration(x.minutes)],
        ["Median drive", dist(x.typical)],
      ],
    );
    if (x.peak && x.longest)
      chapter(
        "distance",
        "Your biggest day",
        dist(x.peak.km),
        `${f.date(x.peak.at)} led the year. ${name} was the busiest month with ${dist(best.km)}.`,
        [
          ["Longest drive", dist(x.longest.km)],
          ["On", f.date(x.longest.at)],
        ],
      );
    chapter(
      "hour",
      "Your busiest hour",
      f.hour(x.hour),
      `${count(x.starts, "drive")} started in this hour. Times follow ${clock}.`,
      [
        ["Morning starts", n(x.early)],
        ["Weekend days", n(x.scores.get("weekend")?.value ?? 0)],
      ],
    );
    if (x.places || x.cities)
      chapter(
        "destinations",
        "Places you reached",
        x.places
          ? count(x.places, "destination")
          : count(x.cities, "city", "cities"),
        "Each known stop counts once. A return journey counts as a separate route.",
        [
          ["Cities", n(x.cities)],
          ["Most trips on one route", n(x.scores.get("loop")?.value ?? 0)],
        ],
      );
    if (x.up !== null)
      chapter(
        "ascent",
        "Into the hills",
        f.elevation(x.up),
        "Total climb across recorded drives. The temperatures are drive averages.",
        [
          ["Coldest drive", f.temperature(x.cold)],
          ["Warmest drive", f.temperature(x.warm)],
          ["Total descent", f.elevation(x.down)],
        ],
      );
    if (x.coverage || x.measured)
      chapter(
        "recovery",
        x.coverage ? "Back to the battery" : "Energy on the road",
        x.coverage ? f.energyFine(x.recovered) : energy(x.used),
        x.coverage
          ? `Estimated recovery from power samples on ${count(x.coverage, "drive")}. Gaps over five minutes do not count.`
          : "Estimated from the change in range on drives with readings.",
        [
          [
            "Average use",
            x.measured ? f.efficiency((x.used * 1000) / x.measured) : "—",
          ],
          ["Distance with readings", x.measured ? dist(x.measured) : "—"],
        ],
      );
  }
  if (charges.length) {
    const unknown = charges.length - x.ac - x.dc;
    const mix = unknown
      ? `${count(unknown, "charge")} with unknown type.`
      : `AC charging supplied ${n((x.acKwh / x.added) * 100, 1)}% of the energy.`;
    chapter(
      "plugged",
      "Energy added",
      energy(x.added),
      `${count(charges.length, "charge")} this year. ${mix}`,
      [
        [`AC · ${count(x.ac, "charge")}`, energy(x.acKwh)],
        [`DC · ${count(x.dc, "charge")}`, energy(x.dcKwh)],
      ],
    );
    if (x.tesla)
      chapter(
        "network",
        "Tesla fast charging",
        energy(x.teslaKwh),
        `${count(x.tesla, "charge")} with a confirmed Tesla charger. Night runs from ${f.hour(23)} to before ${f.hour(7)}.`,
        [
          ["Night starts", n(x.night)],
          ["Known sites", n(x.scores.get("network")?.value ?? 0)],
        ],
      );
    if (x.biggest)
      chapter(
        "charge",
        "Your biggest charge",
        energy(x.biggest.added),
        `${f.date(x.biggest.at)} · ${f.duration(x.chargeMinutes)} of charge time across the year.`,
        [
          [
            range === "ideal" ? "Ideal range added" : "Rated range added",
            dist(x.gain),
          ],
          ["Median end level", x.endLevel === null ? "—" : n(x.endLevel) + "%"],
        ],
      );
    const capacity = batteryCapacity(input.capacity ?? []);
    if (capacity)
      chapter(
        "capacity",
        "Battery capacity",
        f.energyFine(capacity.nowKwh),
        "An estimate from up to five recent charges. Each comparison uses this year’s readings.",
        [
          ["Best estimate", f.energyFine(capacity.bestKwh)],
          [
            "Share of best",
            capacity.healthPercent === null
              ? "—"
              : n(capacity.healthPercent, 1) + "%",
          ],
        ],
      );
    if (x.priced)
      chapter(
        "cost",
        "Known charge costs",
        f.cost(x.cost),
        `Prices cover ${n(x.priced)} of ${count(charges.length, "charge")}. The total excludes missing prices.`,
        [
          ["Estimated prices", n(x.estimated)],
          ["Missing prices", n(charges.length - x.priced)],
        ],
      );
  }
  if (updates.length)
    chapter(
      "software",
      "New on board",
      count(updates.length, "update"),
      "Software updates that finished this year.",
      [
        ["Latest version", updates.at(-1)!.version],
        ["Installed", f.date(updates.at(-1)!.at)],
      ],
    );
  const badges = chapters.length ? collection(x, f, range) : [];
  const earned = badges.filter((b) => b.earned).length;
  const summary = `${n(earned)} of ${n(badges.length)} badges`;
  if (chapters.length)
    chapter(
      "collection",
      "Your collection",
      summary,
      `Explore the milestones ${carName} reached this year.`,
      [],
    );
  return {
    vehicle,
    title: `${carName} · ${year}`,
    animate: f.settings.motion !== "reduced",
    subtitle: `Through ${f.date(now)} · ${clock}`,
    year,
    endsAt,
    chapters,
    months,
    badges,
    collection: summary,
    empty: chapters.length
      ? null
      : `No completed drives, charges or software updates for ${carName} in ${year} yet.`,
  };
}
