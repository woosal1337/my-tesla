<p align="center">
  <a href="https://mytesla.chele.bi"><img src="docs/images/logo.svg" alt="My Tesla project site" width="76" height="76"></a>
</p>

<h1 align="center">My Tesla</h1>

<p align="center">Your TeslaMate data on the web, iOS and Android. Hosted on your own server.</p>

<p align="center">
  <a href="https://github.com/woosal1337/my-tesla/releases/tag/v2.5.0">v2.5.0</a> ·
  <a href="docs/screenshots.md">Screenshots</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="docs/mobile.md">Mobile</a> ·
  <a href="#documentation">Docs</a>
</p>

<p align="center">
  <a href="docs/screenshots.md#web-dashboard"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshots/web-overview-dark.webp">
    <img src="docs/images/screenshots/web-overview-light.webp" width="69%" alt="Web Overview with Juniper charging at 80%, the December recap and car details">
  </picture></a>
  <a href="docs/screenshots.md#mobile-app"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screenshots/ios/overview-dark.webp">
    <img src="docs/images/screenshots/ios/overview-light.webp" width="28%" alt="iPhone Overview with the same Model Y, its charge limit and shortcuts to Timeline, Report and Year">
  </picture></a>
</p>

[TeslaMate](https://github.com/teslamate-org/teslamate) records your drives and charges. With My Tesla you can trace a trip, check charging costs or see how your battery changes over time. The server uses a **read-only** database account. Only the server connects to TeslaMate.

| Platform | Version | Get started |
| --- | --- | --- |
| Web dashboard and API | [2.5.0](package.json) | [Install the server](docs/installation.md) · [Upgrade](docs/upgrading.md) |
| iOS and Android | [1.0.0](mobile/app.config.ts) | [Build the app](docs/mobile.md#run-on-a-simulator-or-a-phone) · [Pair a phone](docs/mobile.md#sign-in-to-a-real-server) |

The mobile app has its own version number. For the December recap, use the server and mobile source from the same [v2.5.0 release](https://github.com/woosal1337/my-tesla/releases/tag/v2.5.0).

## Screenshots

### Your year in December

From December 1 through 31, Overview offers a recap for the current year in your account time zone. In 2026 the button reads **Play my 2026 recap**. The story uses completed drives and charges for the selected car. Open **View summary** for monthly totals and all 18 badges. Select a badge to see its goal and the first day you met it.

<p align="center">
  <img src="docs/images/screenshots/ios/recap.webp" alt="Juniper drove 2,982 km across 58 days" width="32%">
  <img src="docs/images/screenshots/ios/recap-side.webp" alt="The side view of Juniper on the busiest day of the year" width="32%">
  <img src="docs/images/screenshots/ios/badge-detail.webp" alt="The Open Road badge shows 2,982 km against a 1,000 km goal" width="32%">
</p>

The [screen gallery](docs/screenshots.md) uses synthetic data around Phoenix, Arizona. It includes the [web dashboard](docs/screenshots.md#web-dashboard), [mobile browser](docs/screenshots.md#mobile-browser) and [iPhone app](docs/screenshots.md#mobile-app).

### Trips and charging

<p align="center">
  <a href="docs/images/screenshots/drive-dark.png"><img src="docs/images/screenshots/drive-dark.png" alt="An 18 km route home from the office in Phoenix" width="49%"></a>
  <a href="docs/images/screenshots/charge-insights-dark.png"><img src="docs/images/screenshots/charge-insights-dark.png" alt="Charging totals and two DC charge curves" width="49%"></a>
</p>

## Features

| Find out | Web | Mobile app |
| --- | --- | --- |
| Is the car locked? How long until it reaches the charge limit? | Overview → Live | Overview → Status |
| Where did I stop on a trip? | Drives → select a trip | Drives → select a trip |
| When did I drive, park or charge on a given day? | Overview → Timeline | Overview → Timeline |
| How much did I spend on charging? | Charging → Insights | Charging → Charging insights |
| How has battery capacity changed? | Battery | Insights → Battery |
| Which routes do I drive most often? | Places | Insights → Places |
| How does a past year compare? | Stats → Year in review | Overview → Year |
| How can I export my data? | Drives and Charging for CSV files. Open a drive for GPX. | Drives → Report for CSV files. Open a drive for GPX. |

[Live status](docs/live-status.md) and [phone alerts](docs/mobile.md#push-alerts) use the optional TeslaMate MQTT feed. My Tesla only reads the feed. Each account has its own units, time zone and map settings. The phone keeps its own theme.

## Quick start

### Try the demo

Run the demo on your computer with 60 days of synthetic records for two cars. You need Docker. The demo needs no Tesla account or database setup.

```bash
docker run --rm -p 127.0.0.1:3000:3000 -e DEMO_MODE=1 ghcr.io/woosal1337/my-tesla:2.5.0
```

Open [Juniper in the local demo](http://localhost:3000/cars/2). The demo has no sign-in. Keep it separate from your own database. You can also [run it from source](docs/demo-site.md#run-it-locally).

### Connect your TeslaMate server

1. [Create a read-only role](docs/teslamate-database.md) for the TeslaMate database.
2. [Add the dashboard to Docker Compose](docs/installation.md#method-1-add-it-to-the-teslamate-compose-file). Keep the `/data` volume for accounts and settings.
3. Serve the dashboard over HTTPS. Use the setup link in the server log to [create the first account](docs/authentication.md).
4. To connect a phone, open **Settings → Mobile app → Pair a phone** on the web. Scan the code in the app and select **Allow** on the web.

## Documentation

| Topic | Guide |
| --- | --- |
| Set up a server | [Installation](docs/installation.md) · [Database role](docs/teslamate-database.md) · [Upgrades](docs/upgrading.md) |
| Manage access | [Accounts and sign-in](docs/authentication.md) · [Privacy and map settings](docs/privacy.md) |
| Configure the dashboard | [Settings](docs/configuration.md) · [Live status](docs/live-status.md) · [Value colors](docs/value-colors.md) |
| Use a phone | [Mobile setup](docs/mobile.md) · [Pairing](docs/mobile.md#sign-in-to-a-real-server) · [Push alerts](docs/mobile.md#push-alerts) |
| Use data in other apps | [API and exports](docs/api.md) · [Calendar feed](docs/api.md#calendar-feed) |
| Run the demo | [Demo site](docs/demo-site.md) · [Demo data](docs/demo-data.md) |
| Fix a problem | [Troubleshooting](docs/troubleshooting.md) · [Security](SECURITY.md) |
| Develop and contribute | [Development](docs/development.md) · [Quality checks](docs/quality.md) · [Contributing](CONTRIBUTING.md) |
| Understand the code | [Architecture](docs/architecture.md) · [Decisions](docs/decisions/) · [Changelog](CHANGELOG.md) |

## Requirements

A live installation needs TeslaMate and its PostgreSQL database. The container supports Linux on AMD64 and ARM64. To build from source, use Node.js 24 and Bun 1.4.3. See the [mobile tool versions](docs/mobile.md#tools) for Xcode and Android.

My Tesla reads the TeslaMate schema directly. Check the [tested versions](docs/upgrading.md#tested-versions) when you upgrade TeslaMate.

## License and credits

My Tesla uses the [GNU Affero General Public License v3.0 or later](LICENSE). Some queries follow the TeslaMate Grafana dashboards under the same license.

[TeslaMate](https://github.com/teslamate-org/teslamate) records the data. The interface uses [shadcn/ui](https://ui.shadcn.com), [mapcn](https://mapcn.dev), [Recharts](https://recharts.org), [MapLibre](https://maplibre.org/) and [NumberFlow](https://number-flow.barvian.me). [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and [CARTO](https://carto.com/attributions) provide map data and tiles.

My Tesla is an independent community project. Tesla, Inc. and the TeslaMate project do not sponsor or support it. Tesla and related marks belong to Tesla, Inc.
