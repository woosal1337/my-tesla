import type postgres from "postgres";
import type { chargeSessionsRelation } from "./charge-sessions-sql";
import type { RangeKind } from "./range-columns";

type Window = { carId: number; from: Date; to: Date };
type Sessions = ReturnType<typeof chargeSessionsRelation>;
export type RecapDrive = {
  id: number;
  at: Date;
  km: number | null;
  minutes: number | null;
  up: number | null;
  down: number | null;
  temperature: number | null;
  origin: string | null;
  destination: string | null;
  city: string | null;
  used: number | null;
};
export type RecapCharge = {
  at: Date;
  added: number;
  minutes: number | null;
  gain: number | null;
  cost: number | null;
  estimated: boolean;
  site: string | null;
  fast: boolean | null;
  tesla: boolean;
  level: number | null;
};
export type RecapUpdate = { at: Date; version: string };
export type Recovery = { id: number; kwh: number };
export type RecapInput = {
  capacity?: { at: Date; kwh: number }[];
  drives: RecapDrive[];
  charges: RecapCharge[];
  updates: RecapUpdate[];
  recovery: Recovery[];
};

function bound(sql: postgres.Sql, at: Date) {
  return sql`(${at.toISOString()}::timestamptz at time zone 'UTC')`;
}

function drivesIn(sql: postgres.Sql, w: Window) {
  return sql`d.car_id=${w.carId} and d.end_date is not null
 and d.start_date>=${bound(sql, w.from)} and d.start_date<${bound(sql, w.to)}
 and d.end_date<=${bound(sql, w.to)}`;
}

export function recapDrives(sql: postgres.Sql, w: Window, kind: RangeKind) {
  const start = sql(`d.start_${kind}_range_km`),
    end = sql(`d.end_${kind}_range_km`);
  return sql<RecapDrive[]>`
 select d.id, d.start_date at time zone 'UTC' as at, d.distance::float8 km, d.duration_min::int minutes,
 d.ascent::float8 as up, d.descent::float8 as down, d.outside_temp_avg::float8 temperature,
 coalesce('g'||d.start_geofence_id,'a'||d.start_address_id) origin,
 coalesce('g'||d.end_geofence_id,'a'||d.end_address_id) destination,
 case when nullif(trim(a.city),'') is not null then concat_ws('/',a.country,a.state,a.city) end city,
 case when ${start} is not null and ${end} is not null
   then greatest(${start}-${end},0)::float8*c.efficiency::float8 end as used
 from drives d join cars c on c.id=d.car_id left join addresses a on a.id=d.end_address_id
 where ${drivesIn(sql, w)}
 order by d.start_date,d.id`;
}

export function recapRecovery(sql: postgres.Sql, w: Window) {
  return sql<Recovery[]>`
 select id, sum(seconds/7200.0 * case
   when b<=0 and a<=0 then -(a+b)
   when a<0 then a*a/(b-a)
   when b<0 then b*b/(a-b)
   else 0 end)::float8 as kwh
 from (
   select d.id, extract(epoch from p.date-lag(p.date) over samples)::float8 seconds,
     lag(p.power::float8) over samples a,p.power::float8 b
   from drives d join positions p on p.drive_id=d.id
   where ${drivesIn(sql, w)}
   window samples as (partition by d.id order by p.date,p.id)
 ) spans
 where seconds>0 and seconds<=300 and a is not null and b is not null
 group by id`;
}

export function recapCharges(
  sql: postgres.Sql,
  w: Window,
  sessions: Sessions,
  kind: RangeKind,
) {
  const start = sql(`cp.start_${kind}_range_km`),
    end = sql(`cp.end_${kind}_range_km`);
  return sql<RecapCharge[]>`
 select cp.start_date at time zone 'UTC' as at,cp.charge_energy_added::float8 added,
 cp.duration_min::int minutes, (${end}-${start})::float8 gain,cp.cost::float8 cost,
 cp.cost_estimated estimated,cp.end_battery_level::int as level,
 coalesce('g'||cp.geofence_id,'a'||cp.address_id) site,
 samples.fast, coalesce(samples.identified and not samples.conflict,false) tesla
 from ${sessions} cp
 cross join lateral (
  select bool_or(c.fast_charger_present) fast,
   bool_or(c.fast_charger_present and c.fast_charger_type='Tesla' and c.fast_charger_brand='Tesla') identified,
   bool_or(c.fast_charger_present and
    (coalesce(nullif(c.fast_charger_type,''),'Tesla')<>'Tesla' or coalesce(nullif(c.fast_charger_brand,''),'Tesla')<>'Tesla')) conflict
  from charges c where c.charging_process_id=cp.id
 ) samples
 where cp.car_id=${w.carId} and cp.charge_energy_added>0.01
 and cp.start_date>=${bound(sql, w.from)} and cp.start_date<${bound(sql, w.to)}
 and cp.end_date<=${bound(sql, w.to)}
 order by cp.start_date,cp.id`;
}

export function recapUpdates(sql: postgres.Sql, w: Window) {
  return sql<RecapUpdate[]>`
 select end_date at time zone 'UTC' as at,version
 from updates where car_id=${w.carId} and end_date>=${bound(sql, w.from)} and end_date<${bound(sql, w.to)}
 order by end_date,id`;
}
