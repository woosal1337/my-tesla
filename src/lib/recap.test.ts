import { PGlite } from "@electric-sql/pglite";
import { expect, test } from "bun:test";
import type postgres from "postgres";
import { recapPage } from "./app/recap";
import { noPrices } from "./charge-cost";
import { chargeSessionsRelation } from "./charge-sessions-sql";
import { loadDemo } from "./demo/load";
import { createFormatter } from "./format";
import { defaultPreferences } from "./preferences";
import { recapOffer } from "./recap-season";
import {
  recapCharges,
  recapDrives,
  recapRecovery,
  recapUpdates,
} from "./recap-sql";
import { createSql } from "./sql-template";
import { yearWindow } from "./year-review";

test("December uses the account zone at both midnight boundaries", () => {
  const at = (date: string, zone = "Europe/Istanbul") =>
    recapOffer(new Date(date), zone);
  expect(at("2026-11-30T20:59:59.999Z")).toBeNull();
  expect(at("2026-11-30T21:00:00Z")?.year).toBe(2026);
  expect(at("2026-12-31T20:59:59.999Z")?.endsAt).toBe(
    Date.parse("2026-12-31T21:00:00Z"),
  );
  expect(at("2026-12-31T21:00:00Z")).toBeNull();
  expect(at("2027-01-01T06:59:59Z", "America/Phoenix")?.year).toBe(2026);
  expect(at("2027-01-01T07:00:00Z", "America/Phoenix")).toBeNull();
  expect(at("2027-12-24T00:00:00Z")?.year).toBe(2027);
});

test("A recap only reads the selected car through the request time", async () => {
  const db = new PGlite();
  try {
    const now = new Date("2026-12-16T08:30:00Z");
    const zone = "Europe/Istanbul";
    const offer = recapOffer(now, zone)!;
    const f = createFormatter(defaultPreferences, zone);
    await db.exec("set timezone='UTC'");
    await loadDemo(db, { now, days: 60, seed: 20261001 });
    await db.exec("set default_transaction_read_only=on");
    const sql = createSql(
      async (text, params) => (await db.query(text, params)).rows as never,
    ) as unknown as postgres.Sql;
    const w = { carId: 2, from: yearWindow(offer.year, zone).from, to: now };
    const drives = await recapDrives(sql, w, "rated");
    const charges = await recapCharges(
      sql,
      w,
      chargeSessionsRelation(sql, 2, noPrices),
      "rated",
    );
    const updates = await recapUpdates(sql, w);
    const recovery = await recapRecovery(sql, w);
    const input = { drives, charges, updates, recovery };
    const page = recapPage(input, offer, "Test", f, now, "rated");
    expect(drives).toHaveLength(133);
    expect(charges).toHaveLength(21);
    expect(recovery.reduce((a, b) => a + b.kwh, 0)).toBeCloseTo(3.4, 1);
    expect(page.chapters[0].value).toBe(f.distance(2982.453));
    expect(page.badges).toHaveLength(18);
    expect(page.badges.filter((b) => b.earned)).toHaveLength(16);
    expect(page.badges.find((b) => b.id === "owl")?.value).toBe("3");
    expect(page.months).toHaveLength(3);
    expect(JSON.stringify(page)).not.toContain("Scottsdale");
    const miles = recapPage(
      input,
      offer,
      "Test",
      createFormatter({ ...defaultPreferences, distance: "mi" }, zone),
      now,
      "rated",
    );
    expect(miles.badges.map((b) => b.earned)).toEqual(
      page.badges.map((b) => b.earned),
    );
    expect(miles.chapters[0].value).toEndWith(" mi");
    expect(await recapDrives(sql, { ...w, carId: 999 }, "ideal")).toHaveLength(
      0,
    );
    expect(
      await recapCharges(
        sql,
        { ...w, to: w.from },
        chargeSessionsRelation(sql, 2, noPrices),
        "ideal",
      ),
    ).toHaveLength(0);
    expect(
      recapPage(
        { ...input, drives: [], charges: [], updates: [] },
        offer,
        "Test",
        f,
        now,
        "ideal",
      ).empty,
    ).toBeTruthy();
  } finally {
    await db.close();
  }
}, 20000);

test("Night starts follow the clock, free charges count and missing prices do not", () => {
  const now = new Date("2026-12-30T20:00Z");
  const offer = recapOffer(now, "UTC")!;
  const f = createFormatter(defaultPreferences, "UTC");
  const charges = ["22:59", "23:00", "06:59", "07:00"]
    .map((time, i) => ({
      at: new Date(`2026-12-10T${time}Z`),
      added: 15,
      minutes: 10,
      gain: i === 1 ? null : 250,
      cost: i === 3 ? null : 0,
      estimated: false,
      site: "g1",
      fast: true,
      tesla: true,
      level: 60,
    }))
    .sort((a, b) => +a.at - +b.at);
  const page = recapPage(
    { charges, drives: [], updates: [], recovery: [] },
    offer,
    "Test",
    f,
    now,
    "rated",
  );
  expect(page.chapters.some((x) => x.title === "Battery capacity")).toBe(false);
  const withReadings = recapPage(
    {
      drives: [],
      charges,
      updates: [],
      recovery: [],
      capacity: [80, 65, 72, 69, 68, 70].map((kwh, i) => ({
        kwh,
        at: new Date(Date.UTC(2026, 11, i + 1)),
      })),
    },
    offer,
    "Test",
    createFormatter({ ...defaultPreferences, motion: "reduced" }, "UTC"),
    now,
    "rated",
  );
  const battery = withReadings.chapters.find(
    (x) => x.title === "Battery capacity",
  );
  expect(withReadings.animate).toBe(false);
  expect(battery?.value).toEqual(f.energyFine(69));
  expect(battery?.facts[0]?.value).toEqual(f.energyFine(80));
  expect(page.badges.find((x) => x.id === "owl")?.value).toBe("2");
  expect(page.badges.find((x) => x.id === "network")?.earned).toBeNull();
  expect(page.badges.find((x) => x.id === "range")?.earned).toBeNull();
  expect(
    page.chapters.find((x) => x.title === "Known charge costs")?.detail,
  ).toContain("3 of 4");
  expect(page.chapters.some((x) => x.title === "On the road")).toBe(false);
});

test("Do not round up a badge or count a second drive as a new day", () => {
  const now = new Date("2026-12-30T20:00Z");
  const offer = recapOffer(now, "UTC")!;
  const f = createFormatter(defaultPreferences, "UTC");
  const drives = [999.99, 0, 0.01].map((km, i) => ({
    id: i,
    at: new Date(i === 2 ? "2026-02-02T10:00Z" : "2026-01-01T07:00Z"),
    km,
    minutes: 40,
    up: null,
    down: null,
    temperature: null,
    origin: null,
    destination: null,
    city: null,
    used: null,
  }));
  const awards = (n: number) =>
    recapPage(
      { drives: drives.slice(0, n), charges: [], updates: [], recovery: [] },
      offer,
      "Test",
      f,
      now,
      "rated",
    ).badges;
  expect(awards(2).find((a) => a.id === "road")?.earned).toBeNull();
  expect(awards(3).find((a) => a.id === "road")?.earned).toBe(
    f.date(drives[2].at),
  );
  expect(awards(3).find((a) => a.id === "days")?.value).toBe("2");
  expect(awards(3).find((a) => a.id === "regen")?.value).toBe("—");
});

test("A full year can earn all 18 badges on the first day each rule holds", () => {
  const now = new Date("2026-12-31T23:55:00Z");
  const offer = recapOffer(now, "UTC")!;
  const f = createFormatter(defaultPreferences, "UTC");
  const drives = Array.from({ length: 48 }, (_, id) => ({
    id,
    at: new Date(Date.UTC(2026, Math.floor(id / 4), [1, 7, 8, 15][id % 4], 7)),
    minutes: id === 0 ? 180 : 20,
    km: id === 0 ? 200 : 20,
    origin: "g1",
    destination: id < 20 ? "g2" : "g" + id,
    city: "city" + (id % 4),
    up: 125,
    down: 125,
    temperature: 12,
    used: 3,
  }));
  const charges = Array.from({ length: 13 }, (_, i) => ({
    at: new Date(Date.UTC(2026, 0, 1 + i, 2)),
    added: 10,
    minutes: 20,
    gain: 80,
    cost: 1,
    estimated: true,
    site: "g" + i,
    fast: i < 3,
    tesla: i < 3,
    level: 75,
  }));
  const recovery = drives.map(({ id }) => ({ id, kwh: 0.25 }));
  const updates = drives
    .slice(0, 2)
    .map(({ at, id }) => ({ at, version: String(id) }));
  const page = recapPage(
    { drives, charges, recovery, updates },
    offer,
    "Test",
    f,
    now,
    "rated",
  );
  expect(page.badges).toHaveLength(18);
  expect(page.badges.every((b) => b.earned)).toBe(true);
  const date = (id: string) => page.badges.find((b) => b.id === id)?.earned;
  expect(date("loop")).toBe(f.date(drives[19].at));
  expect(date("year")).toBe(f.date(drives[44].at));
  expect(date("network")).toBe(f.date(charges[2].at));
  expect(date("regen")).toBe(f.date(drives[3].at));
  expect(date("range")).toBe(f.date(charges[12].at));
  expect(date("climb")).toBe(f.date(drives[39].at));
  expect(page.months).toHaveLength(12);
});
