---
name: verify
description: Run My Tesla on demo data as a user does and check a change in it. Use it before each commit that changes a page, the API, the accounts, the landing page or the mobile app, and each time someone asks if a change works.
---

# Verify a change

This skill says how to start My Tesla and how to walk through each feature.
Tests show that the code does what the tests say. This skill shows that the product works.

Use only the demo data. Never put the address of a real TeslaMate database in a command, and never print a value from one.

## Start

Run the commands at the repository root. They need no secret.

1. Install: `bun install --frozen-lockfile && bun install --cwd mobile --frozen-lockfile`
2. Test data: none. `DEMO_MODE=1` makes 60 days of synthetic records for two cars, "Highland" (1) and "Juniper" (2). It has no accounts and never opens `DATABASE_URL`.
3. Choose a free port. The examples use 3171: `lsof -nP -iTCP:3171 -sTCP:LISTEN` prints nothing when the port is free.
4. Start:

   ```bash
   DEMO_MODE=1 DISPLAY_TIME_ZONE=America/Phoenix NEXT_DIST_DIR=.next-demo NEXT_TELEMETRY_DISABLED=1 \
     bun run dev -- -H 127.0.0.1 -p 3171
   ```

5. Ready when: `curl -s http://localhost:3171/api/health` prints `{"status":"ok","database":"ok"}`.
6. Stop: `kill $(lsof -tnP -iTCP:3171 -sTCP:LISTEN)`. Then run `git diff tsconfig.json`. If the server added its build folder there, restore that file. Remove `.next-demo`.

The accounts need a second server, because the demo has none. The flow "accounts" gives its command.

## Check a change

1. Start the project.
2. Find each flow below that the change touches. Walk through it, step by step.
3. Try one thing that must fail. Make sure that it fails in the right way.
4. Look at one flow near the change that must stay the same.
5. Show the evidence: the command output, the response, or a screenshot. A sentence that says "it works" is not evidence.
6. Report each step that you did not run, with the reason.

`playwright-core` is a dev dependency, so a script can drive a browser: `bun -e 'import { chromium } from "playwright-core"; …'`. Run `bunx playwright-core install chromium` one time. Wait 3 seconds after a click on a setting, because the page saves it in the background.

## Keep this skill current

Do this on the same branch as the change.

- A new capability in `openspec/specs/` gets a flow here with the same name. The `verify` check fails without it.
- A changed behavior changes its flow. The review checks this.
- A removed capability loses its flow.
- A step that failed for a reason outside the change gets the fix here, so the next run does not lose the time again.

## Flows

In these flows, `B` is `http://localhost:3171`.

### dashboard-pages

1. Open `$B/cars/2`. The page shows the name "Juniper", the state "Charging", the battery level, and the car.
2. Open `timeline`, `drives`, `drives/trip`, `charging`, `charging/insights`, `battery`, `stats`, `stats/year`, `places`, and `settings` under `$B/cars/2/`. Each one answers 200 with its own heading.
3. Open one drive, one trip, and one charge from the lists.
4. Must fail: open `$B/cars/9`. The page says "My Tesla has no car or page at this address." The status is 200, because the loading screen starts the answer first.

### december-recap

This flow works in December only.

1. Open `$B/cars/2` and press **Play my {year} recap**. The story starts at chapter 1 of 13 with the distance of the year.
2. Must fail: in another month, `curl -s -o /dev/null -w '%{http_code}' $B/api/app/cars/2/recap` prints 410. This case was not run, because the first run was in December.

### settings

1. Open `$B/cars/2/settings` and choose **Miles**. Open `$B/cars/2/drives`. Each distance is in mi, and none is in km.
2. Open `$B/cars/2/places`. It shows a map.
3. Must fail: in Settings, set Maps to **Hide**. Open Places again. The page holds no map.

### script-api

1. `curl -s $B/api/cars.json` lists two cars, and `defaultCarId` is 2.
2. `curl -s $B/api/cars/2/summary.json` gives metric values and no `location`. With `?location=1` it gives the position.
3. `drives.csv`, `charges.csv`, and `calendar.ics` under `$B/api/cars/2/` give rows. Take the id of a drive from `$B/api/app/cars/2/drives`. Then `drives/<id>.gpx` gives a track.
4. Must fail: `curl -s -w ' %{http_code}' "$B/api/cars/2/drives.csv?from=nope"` answers 400 and asks for `YYYY-MM-DD`.

### app-api

1. `overview`, `drives`, `charges`, `battery`, `stats`, `places`, `charging`, `year`, `timeline`, and `report` under `$B/api/app/cars/2/` answer 200 with JSON.
2. Must fail: `$B/api/app/cars/9/overview` answers 404 with `{"error":"No such record."}`.
3. Must fail: `PUT $B/api/push` answers 409, because the demo has no MQTT feed.

### accounts

This server has accounts and no database. Port 1 has no listener, so no data can reach it.

1. Start it with an empty data folder:

   ```bash
   data=$(mktemp -d)
   DATABASE_URL=postgresql://teslamate_ro@127.0.0.1:1/teslamate AUTH_DATABASE_FILE=$data/auth.sqlite \
     PREFERENCES_FILE=$data/preferences.json NEXT_DIST_DIR=.next-build NEXT_TELEMETRY_DISABLED=1 \
     bun run dev -- -H 127.0.0.1 -p 3172
   ```

2. Must fail: before the setup, `curl -s -w ' %{http_code}' http://localhost:3172/api/cars.json` answers 503 and asks for the admin account.
3. Must fail: open `http://localhost:3172/setup?token=wrong` and send the form. It says that the setup code is wrong.
4. Open the setup link from the server log. Use `owner@example.com` and a new random password of 15 characters or more. The browser gets the cookie `mytesla-session`, and `/account` shows "Sessions and phones".
5. Must fail: in a new browser session, open `/account`. It goes to `/login?next=%2Faccount`. A wrong password gives "The email or the password is wrong."
6. Sign in with the right password. The browser goes back to `/account`.
7. Must fail: `/api/cars.json` without a cookie or a token now answers 401.
8. Stop the server, and remove `.next-build` and the data folder.

### read-only-database

1. Must fail: start the server of the flow "accounts" with the user `teslamate` in `DATABASE_URL`. `/api/health` answers 503, and the log says "Use the read-only role in DATABASE_URL".
2. Not run: the PostgreSQL demo of `docs/demo-data.md` with `bun run seed:demo`. It needs Docker, and no Docker engine ran on the machine. Run it for a change to `src/lib/database.ts`, `src/lib/database-config.ts`, or `tools/demo/`.

### landing-page

A merge to `main` publishes this page.

1. Run `STATIC_LANDING=1 bun run build`. The route list holds `/`, `/_not-found`, and images only.
2. `out/index.html` holds the heading "Every drive, charge, and kilometer of your Tesla."
3. Must fail: `ls out/cars out/api` finds nothing. Then remove `out`.

### mobile-app

1. Run `CI=1 bunx expo export --platform ios --output-dir dist` in `mobile/`. It prints "Exported: dist". Then remove `mobile/dist`.
2. Not run: the screens on a simulator or a phone. They need a native development build. `docs/mobile.md` gives the steps. Run them for each change to a screen, a gesture, the camera, or push alerts.
