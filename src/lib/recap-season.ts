import type { RecapOffer } from "./app/contract";
import { localParts } from "./date-format";
import { yearWindow } from "./year-review";

export function recapOffer(now: Date, timeZone: string): RecapOffer | null {
  const { year, month } = localParts(now, timeZone);
  if (month !== 12) return null;
  return {
    year,
    label: `Play my ${year} recap`,
    endsAt: yearWindow(year, timeZone).to.getTime(),
  };
}
