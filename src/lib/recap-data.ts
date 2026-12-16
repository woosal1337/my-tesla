import "server-only";
import { connection } from "next/server";
import { capacityHistory } from "./battery-data";
import { recapPage } from "./app/recap";
import { chargeSessions } from "./charge-sessions";
import { database } from "./database";
import type { Formatter } from "./format";
import { recapVehicle } from "./recap-vehicle";
import type { Car } from "./queries";
import { recapOffer } from "./recap-season";
import {
  recapCharges,
  recapDrives,
  recapRecovery,
  recapUpdates,
} from "./recap-sql";
import { getEfficiencyRangeKind, getRangeKind, getPreferences } from "./viewer";
import { yearWindow } from "./year-review";

export async function loadRecap(car: Car, f: Formatter, now: Date) {
  const offer = recapOffer(now, f.timeZone);
  if (!offer) return null;
  await connection();
  const w = {
    carId: car.id,
    from: yearWindow(offer.year, f.timeZone).from,
    to: now,
  };
  const [sessions, efficiency, range, preferences] = await Promise.all([
    chargeSessions(car.id),
    getEfficiencyRangeKind(),
    getRangeKind(),
    getPreferences(),
  ]);
  const sql = database();
  const [drives, charges, updates, recovery, capacity] = await Promise.all([
    recapDrives(sql, w, efficiency),
    recapCharges(sql, w, sessions.relation, range),
    recapUpdates(sql, w),
    recapRecovery(sql, w).catch((error: unknown) => {
      if (error instanceof Error && "code" in error && error.code === "57014")
        return [];
      throw error;
    }),
    capacityHistory(car.id),
  ]);
  return recapPage(
    {
      drives,
      charges,
      updates,
      recovery,
      capacity: capacity.filter((p) => p.at >= w.from && p.at <= now),
    },
    offer,
    car.name,
    f,
    now,
    range,
    preferences.overview.render ? recapVehicle(car) : null,
  );
}
