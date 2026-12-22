# Demo site

The [public site](https://mytesla.chele.bi) shows the static landing page. To use the dashboard with synthetic data, [run the local demo](#run-it-locally). You can also [browse the screenshots](screenshots.md) without a server.

| Build | What it serves |
| --- | --- |
| `STATIC_LANDING=1` at build time | The public page and image files. The [Cloudflare workflow](../.github/workflows/deploy-cloudflare.yml) deploys this build from `main`. It redirects `/cars/*` to `/`. |
| `DEMO_MODE=1` on the Next.js server | The dashboard and the mobile API with two demo cars. [Decision 0006](decisions/0006-built-in-demo-database.md) explains the database. |

The static page has no API for **Open the demo** in the app. For a simulator, see [Use a local server](mobile.md#use-a-local-server).

## What demo mode changes

| Part | Normal install | Demo mode |
| --- | --- | --- |
| Data | TeslaMate on PostgreSQL | 60 days of records in PGlite |
| Home page | The selected car | The landing page |
| Settings | A file on the server for each account | A cookie in the browser |
| Dashboard | No banner | A banner marks the data as synthetic |
| Live data | Optional MQTT feed | Fixed values without a live stream |
| Theme | TeslaMate default | Dark with a theme switch |

The demo car charges at 11 kW toward a 90% limit. The Live card and activity island show the time left. The server creates a new set of demo records after six hours.

## Run it locally

For Docker, follow the [quick start](../README.md#quick-start). For source, run these commands at the repository root with Node.js 24 and Bun 1.4.3.

```bash
bun install --frozen-lockfile
DEMO_MODE=1 DISPLAY_TIME_ZONE=America/Phoenix bun run dev
```

Open [Juniper](http://localhost:3000/cars/2) and use the car name to switch to Highland. The [car list](http://localhost:3000/api/cars.json) lets you check that the API works. The demo has no sign-in. Keep real credentials out of this server.

## Deploy your own demo on Vercel

1. Import the repository in Vercel. Vercel detects Next.js and Bun.
2. Set `DEMO_MODE=1` and `DISPLAY_TIME_ZONE=America/Phoenix` for Production and Preview. Set `SITE_URL` to the URL of your demo server. For optional analytics in Production, see [Analytics on the demo site](#analytics-on-the-demo-site).
3. Deploy. Each push to `main` deploys to production. Each push to another branch gets a preview URL.
4. Add your domain in the project settings, and point a `CNAME` record at `cname.vercel-dns.com`.
5. Set the `vercel.app` domain of the project to redirect to your domain with status 308. Then the site has one public address.

Do not set `DATABASE_URL` on a public deployment. Demo mode has no accounts, so a public demo must never read real car data.

## Update the landing page screenshots

1. Run the local demo with synthetic data. Use the same car and time zone for both clients. Hide the `.demo-banner` element in the browser for the capture.
2. Capture Overview at 1440 × 900 in both themes. Capture Battery, Stats and Places in dark mode. Wait for the car and map tiles to load.
3. Update the five PNG files in `public/landing/` and their copies in `docs/images/screenshots/`. Update the [README](../README.md) and [gallery](screenshots.md) if the screen names change.
4. For the native app, capture the iPhone simulator in portrait. Save the screens under `docs/images/screenshots/ios/`. The `phone-` files at the top level show the mobile browser. For the README pair, capture the web dashboard at 1120 × 988 and the iPhone in portrait. Save both themes as lossless WebP files.
5. Refresh the link previews below. Check all captions and image descriptions against the new screens.

## Link previews and icons

The [Open Graph image](../src/app/opengraph-image.jpg) and [X card](../src/app/twitter-image.jpg) use the dark Overview. Both files measure 1200 × 630 pixels. Update the [Open Graph description](../src/app/opengraph-image.alt.txt) and [X description](../src/app/twitter-image.alt.txt) when the screen changes.

| File | Use |
| --- | --- |
| [Shared metadata](../src/lib/root-metadata.ts) | Title and description for both builds |
| [Server page](../src/app/page.tsx) and [static page](../src/app/page.landing.tsx) | Page title, canonical link and structured data |
| [Browser icon](../src/app/icon.svg), [favicon](../src/app/favicon.ico) and [Apple icon](../src/app/apple-icon.png) | Tabs and the iPhone home screen |
| [Manifest](../src/app/manifest.ts) and [icons](../public/icons/) | Icons for the installed web app |
| [Crawler rules](../src/app/robots.ts) and [site map](../src/app/sitemap.ts) | Index control on the server |

`bun run brand:render` builds every image from the T mark in `src/lib/logo.ts` and the screenshot `public/landing/overview-dark.png`. It needs macOS, for `sips`, and Google Chrome. Run it again after a change to the logo or the screenshot.

The script also writes `docs/images/social-preview.png` at 1280 × 640. GitHub has no API for the repository social preview. Upload the file by hand: open the repository settings, then Social preview, then Edit.

Messaging apps keep a preview for days. After an image change, refresh the preview in the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/). WhatsApp uses the same data.

## Analytics on the demo site

The static landing page has analytics off. A demo server can count visits with [Open Analytics](https://github.com/openlabs-so/openanalytics). [Decision 0009](decisions/0009-demo-analytics.md) explains the limits.

1. Make a site in Open Analytics, and allow only your demo domain.
2. Set `OPEN_ANALYTICS_URL` to the collector and `OPEN_ANALYTICS_KEY` to the public tracking key, for Production only.
3. Deploy. The root layout then loads `oa.js` from the collector, with Do Not Track and Global Privacy Control respected. The landing page footer says that the site counts visits.

The tracker counts page views and tab changes. See [analytics.ts](../src/lib/analytics.ts) for the event names. The reports use these names and properties.

| Event | Action and property |
| --- | --- |
| `demo_open` | Open the demo. `place` is `header`, `hero` or `cta`. |
| `install_open` | Open the install guide. `place` is `hero`, `self_host` or `banner`. |
| `github_open` | Open the repository. `place` is `header` or `footer`. |
| `docs_open` | Open the docs. `place` is `nav` or `footer`. |
| `section_jump` | Select a page section. `section` names the target. |
| `landing_open` | Return to the landing page from the demo. |
| `outbound_click` | Open the license or TeslaMate. `host` names the destination. |
| `settings_change` | Change a preference. `setting` names the key. |
| `theme_change` | Switch the landing page theme. `theme` names the choice. |

Links use the `data-oa-event` attribute. Settings calls `trackEvent()`. With analytics off, this function sends nothing.
