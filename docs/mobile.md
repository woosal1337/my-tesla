# Mobile app

Build the iOS or Android app from the [v2.5.0 source](https://github.com/woosal1337/my-tesla/tree/v2.5.0/mobile). The [Expo config](../mobile/app.config.ts) sets the app version to **1.0.0**. The [web server](../package.json) has its own version, **2.5.0**. Use the same release tag for both to get the December recap.

[Build the app](#run-on-a-simulator-or-a-phone) · [Pair a phone](#sign-in-to-a-real-server) · [Set up alerts](#push-alerts) · [Browse all screens](screenshots.md#mobile-app)

<p align="center">
  <img src="images/screenshots/ios/overview-dark.webp" width="32%" alt="Overview with the charge limit and the recap button">
  <img src="images/screenshots/ios/drive.webp" width="32%" alt="A drive across Phoenix with a route map and a GPX export">
  <img src="images/screenshots/ios/charge-insights.webp" width="32%" alt="Charging costs, energy added and fast charge curves">
</p>

The screenshots show synthetic data in the iPhone simulator. The app reads the [My Tesla API](api.md#app-api). The server reads TeslaMate and formats the numbers for your account.

## What the app does

| Tab | What to open |
| --- | --- |
| **Overview** | Switch cars by name. Check the charge level and range. Open **Status** for live values, lock history and tire pressures. **Location** shows the parked car when maps are on. |
| **Drives** | Open a trip to see its stops. Select a drive for the route, charts and GPX file. Swipe between days in **Timeline**. **Report** combines trips and charges for a date range and exports CSV files. |
| **Charging** | Compare daily energy totals. Open a session for the cost breakdown and power curve. **Charging insights** compares AC and DC use, rates and time to charge. |
| **Insights** | Choose **Battery** for capacity estimates. **Stats** includes energy use and **Year in review**. **Places** shows visits, frequent routes and roads traveled. |
| **Settings** | Set the theme on this phone. Change units and map options for your account. Choose alerts for this device or sign out. |

### December recap

From December 1 through 31, open **Overview** and tap the recap button. It shows the current year in your account time zone. Select a different car on Overview to see its own story.

- Swipe or use the arrows to change chapters. Tap **Pause** to stay on one. With reduced motion on, chapters wait for you.
- Tap **View summary** for monthly totals and 18 badges. Select a badge to check its goal and your progress.
- For past years or outside December, use **Overview → Year** or **Insights → Stats → Year in review**.

[See the story on web and iPhone](screenshots.md#december-recap) · [Read the calculation rules](decisions/0046-december-recap.md)

### Data and display

The phone keeps the car list and your last settings. If a refresh fails, the screen keeps the old values and shows a notice. Pull down to try again. With the [MQTT feed](live-status.md) on, Overview and an open charge also refresh when the car changes.

Large text moves row details and figures onto separate lines. On wide screens, Overview places the menu beside the car. Other screens center the main content. See [large text](decisions/0042-large-text-layout.md) and [wide screens](decisions/0043-a-readable-column-on-wide-screens.md).

## Tools

| Tool | Version | Use |
| --- | --- | --- |
| Expo SDK | 58 (React Native 0.88, React 19.3) | [App runtime](../mobile/package.json) |
| Bun | 1.4.3 | Installs the packages and runs the tests |
| EAS CLI | 25 or newer | Cloud builds, push credentials, store uploads |
| Xcode | 27 or newer | Local iOS builds and the iOS Simulator |
| Android SDK | Platform 36 and 37, build tools 37, NDK 27.1, JDK 17 | Local Android builds and the emulator. Android Studio installs them, or the command-line tools: `brew install openjdk@17` and `brew install --cask android-commandlinetools`, then `sdkmanager` for the packages above and an `arm64-v8a` system image. Set `JAVA_HOME` to JDK 17 and `ANDROID_HOME` to the SDK. |

Push alerts do not work in Expo Go, so the app runs as a development build.

## First setup

```bash
bun install --cwd mobile --frozen-lockfile
```

The root quality gates also lint and type-check `mobile/`, so the commit hook needs this install.

### Run on a simulator or a phone

1. Build and install the development app. Pick one:

   ```bash
   cd mobile
   APP_VARIANT=development bun run ios
   APP_VARIANT=development bun run android
   ```

   Or build in the cloud with `eas build --profile development --platform ios`, and install the result on the phone.

2. Start Metro for the installed app:

   ```bash
   cd mobile
   APP_VARIANT=development bun run start
   ```

3. [Pair your phone](#sign-in-to-a-real-server) or [use a local demo server](#use-a-local-server).

On the Android emulator, `localhost` is the emulator itself. Run `adb reverse tcp:3000 tcp:3000` so that a server address with `localhost` reaches your computer, and run it again after `adb` restarts: Maestro restarts it. A pairing code also opens from the command line, which helps on a simulator without a camera: `xcrun simctl openurl booted "mytesla-dev://connect?…"` on iOS, or `adb shell am start -a android.intent.action.VIEW -d "mytesla-dev://connect?…"` on Android, with the query of the QR code.

`APP_VARIANT=development` gives the app its own name, "My Tesla Dev", its own bundle ID, `bi.chele.mytesla.dev`, and the scheme `mytesla-dev`, so it sits next to a store build.

### Use a local server

**For your own car**, follow the [pairing steps](#sign-in-to-a-real-server). The Connect screen reads the server address from the QR code. Use an HTTPS address the phone can reach.

**For a demo build**, the public [project site](https://mytesla.chele.bi) serves a static landing page. It has no car list at `/api/cars.json`. The **Open the demo** button needs that endpoint.

1. [Start the demo server](demo-site.md#run-it-locally) on your computer.
2. For a local build only, set `demoUrl` in [connect.tsx](../mobile/src/app/connect.tsx) to the local demo address. Use `http://localhost:3000` for the iOS Simulator. On Android, run `adb reverse tcp:3000 tcp:3000` before you use that address.
3. Reload the development app or rebuild it. Select **Open the demo**.
4. Restore `demoUrl` before you share a build or commit changes.

## Sign in to a real server

Pair the phone from your account on the web. The phone gets its own token and never needs your password.

1. Set `SITE_URL` on the server to the address that the phone uses. Without it, the code holds the address that the browser uses.
2. Sign in on the web. Open **Settings → Mobile app → Pair a phone** for your car.
3. Tap **Scan the code** in the app and scan the QR code. If you use the phone camera instead, check the server address and tap **Connect**.
4. Check the phone details on the web. Select **Allow** to open the selected car on your phone.

The code holds the server address, the car, and a single-use code that lasts 90 seconds, and the page shows a new one every minute. The phone gets its own token. The app keeps it in the Keychain or the Android Keystore through `expo-secure-store`, for this device only, and sends it as `Authorization: Bearer`. It lasts 90 days after its last use. **Account** on the web lists the phone and signs it out. The app then shows the Connect screen again. **Sign out** in the Settings tab of the app also ends the token on the server. Both ways remove the stored car list, the Settings, the alert choices, and the last shared export from the phone, so a new pairing starts with no alerts. [Decision 0023](decisions/0023-native-accounts.md) explains the design.

iOS keeps the Keychain entries of an app when a person deletes the app. Android removes the Keystore entries, and Android Auto Backup does not hold them. So at the first start of a new install, the app deletes the server address, the phone token, the chosen car, and the alert choices of the earlier install, and shows the Connect screen. An app update keeps the connection. The app cannot run when a person deletes it, so the token stays valid on the server until **Account** on the web signs the phone out, or for 90 days after its last use. Sign out in the Settings tab before you delete the app. [Decision 0040](decisions/0040-a-new-install-starts-signed-out.md) explains the rule.

## Push alerts

The server watches the TeslaMate MQTT feed and sends an alert when an event happens. It needs `MQTT_URL`. Read [Live status](live-status.md).

| Event | When |
| --- | --- |
| Charging started | The charge state turns to Charging |
| Charging complete | A charge reaches the limit |
| Charging stopped | A charge stops before the limit, for example when the cable comes out |
| Left unlocked | The parked car stays unlocked for 10 minutes with nobody inside |
| Software update | The car has a new software update |
| Tire pressure | The car warns about a tire |

`GET /api/push` lists these events, so a new event on the server shows in the app without an app update. Each alert has its own notification channel on Android, so the phone settings can mute one kind.

### Set up push for your own build

1. The repository is linked to the EAS project `@woosal/my-tesla`. `app.config.ts` holds its project ID and owner. For a build of your own, make an Expo account, run `eas init` in `mobile/`, and set the new values in the environment of every build:

   ```bash
   export EAS_PROJECT_ID=<the project id>
   export EAS_OWNER=<your Expo account>
   ```

2. Run `eas credentials` once for each platform. EAS keeps the Apple push key and the Firebase key. Android needs a Firebase project with FCM v1. Read [Expo push notification setup](https://docs.expo.dev/push-notifications/push-notifications-setup/).
3. Build the app again. A token comes only from a real phone, not from a simulator.
4. Optional: turn on enhanced push security in the Expo dashboard, and set its token as `EXPO_ACCESS_TOKEN` on the My Tesla server.
5. In the app, open Settings, turn on an alert, and press "Send a test alert".

The server keeps the tokens in `push-devices.json` next to the Settings file. Sign out in the app removes the push token of the phone. Each push token remembers the phone session that saved it, and the server sends alerts only to phones that are still signed in, so a phone signed out from the web gets no more alerts.

### Add an event

1. Add the event to `carEvents` in `src/lib/push/events.ts`, and add its rule to `changes()` or to `watchStep()`.
2. Add a test to `src/lib/push/events.test.ts`.
3. Update the table above.

The app needs no change. It reads the list from the server.

## Store builds

`mobile/eas.json` has the `production` profile for the stores. EAS Build makes both apps in the cloud:

```bash
cd mobile
bun x eas-cli build --platform android --profile production
bun x eas-cli build --platform ios --profile production
```

- **Android** signs with the keystore that EAS keeps for the project. The first build made it.
- **iOS** uses `credentialsSource: local`, so the build reads `mobile/credentials.json`, which Git ignores. The file points at the `.p12` of the Apple Distribution certificate and at the App Store provisioning profile of `bi.chele.mytesla`. The private key and the `.p12` password are in the vault as `MYTESLA_IOS_DIST_KEY_B64` and `MYTESLA_IOS_DIST_P12_PASSWORD`; the profile downloads from the Apple Developer portal. `eas build --non-interactive` cannot create a distribution certificate itself, so the certificate, the bundle identifier with its push capability, and the profile were made through the App Store Connect API.
- The app version is `version` in `app.config.ts`. EAS keeps the build number and the version code (`appVersionSource: remote`) and raises them on each production build.

A store build connects to any server through the pairing code, so one build serves every install. Submit with `eas submit` once the app record exists in App Store Connect and Google Play.

## Code layout

See the [mobile project guide](../mobile/AGENTS.md) for the full folder structure.

| Path | Content |
| --- | --- |
| [Expo config](../mobile/app.config.ts) | The app name, the IDs, the icons, the splash, and the plugins. `APP_VARIANT` and `EAS_PROJECT_ID` come from the environment. |
| [EAS profiles](../mobile/eas.json) | Build profiles for development, the iOS simulator, preview and production |
| [Routes](../mobile/src/app/) | The Expo Router routes: the root stack with Connect, and the five tabs with a stack each |
| [Screens](../mobile/src/screens/) | The drive, trip, and charge screens, which more than one tab shows |
| [Components](../mobile/src/components/) | The shared components: text, panels, stats, rows, the segmented control, the chart, and the dashboard parts |
| [Mobile API](../mobile/src/api/) | The request with the phone token, the shape check of each answer, and one query hook for each endpoint. A 401 signs the phone out. |
| [Server types](../src/lib/app/contract.ts) | The types of every answer, shared by the server and the app |
| [Story controls](../shared/recap-story.ts) and [image layout](../shared/recap-photos.ts) | Both players use the same chapters and car image positions. |

## Rules

`mobile/AGENTS.md` holds the rules for the app code, and `research/mobile-ui.md` holds the research behind them. Coding agents read `mobile/AGENTS.md` when they work in `mobile/`.

## Checks

| Command | Effect |
| --- | --- |
| `bun run --cwd mobile lint` | ESLint with the Expo rules and the React Compiler rules |
| `bun run --cwd mobile typecheck` | TypeScript in strict mode |
| `bun test mobile` | The pure mobile tests |
| `bun x expo-doctor` in `mobile/` | Checks the Expo setup and the package versions |
| `bun x expo export --platform ios --platform android` in `mobile/` | Bundles both platforms without a device |

`python3 tools/quality.py check` runs the lint and the type check with the web gates.
