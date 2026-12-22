# My Tesla UI stack research

Research date: 2026-10-01

## Question

Which theme, components, and motion tools give a dashboard that feels like the official Tesla app, loads fast, and animates every change of screen?

## Sources

1. A curated catalog of web UI resources, build 2026-09-10: 741 resources, with a tier for each one.
2. The Tesla DESIGN.md in `VoltAgent/awesome-design-md` (`design-md/tesla/DESIGN.md`). The catalog lists that collection at tier S.
3. The Tesla site reference in the same catalog: 10 screenshots, the colors, and the font Universal Sans.
4. The Next.js 16.3.8 guides in `node_modules/next/dist/docs/`: view transitions, `useLinkStatus`, `loading.js`, and `connection()`.

## Tesla tokens

| Token | Value | Use here |
| --- | --- | --- |
| Carbon Dark | `#171A20` | Text in the light theme, and the base for the dark surfaces |
| Electric Blue | `#3E6AE1` | The primary action only |
| Graphite, Pewter, Silver Fog | `#393C41`, `#5C5E62`, `#8E8E8E` | Secondary, muted, and subtle text |
| Light Ash, Cloud Gray | `#F4F4F4`, `#EEEEEE` | Card surface and dividers in the light theme |
| Radius | 4 px for controls, 12 px for cards | `--radius-md` and `--radius-xl` |
| Motion | 0.33 s, `cubic-bezier(0.5, 0, 0, 0.75)` | `--duration` and `--ease-tesla` |
| Depth | No shadows, no borders, no gradients | Surfaces separate by color and space |
| Type | Two weights only, 400 and 500, normal letter spacing | Inter with its optical sizes |

Universal Sans is Tesla's own typeface and has no public licence. Inter is the nearest free face in Index (tier S). It has text and display optical sizes, like the Universal Sans Text and Display split, and tabular figures for the numbers.

## Selected libraries

| Need | Selection | Index tier | Version |
| --- | --- | --- | --- |
| Components | shadcn/ui on Base UI, the shadcn 4 default | S | shadcn 4.21.0, `@base-ui/react` 1.8.0 |
| Class merging | `cn` by shadcn, added by the shadcn CLI | Not listed | 0.4.0 |
| Screen transitions | React `ViewTransition`, built into the Next.js App Router | Not a package | Next.js 16.3.8 |
| Small motion | Motion, for the sliding tab highlight and the activity island | S | 13.4.6 |
| Animated numbers | NumberFlow, for battery, range, and odometer | S | 0.6.2 |
| Icons | Lucide, the shadcn default | Not needed | 1.49.0 |
| Charts | shadcn charts on Recharts | shadcn/ui, S | Recharts 3.8.0 |
| Maps | mapcn on MapLibre GL | S | MapLibre GL 6.11.2 |
| QR code | `uqr` encodes on the server, and the page draws the path of the dark modules | Not listed | 0.1.3 |

## Patterns

1. **Splash.** A client overlay in the root layout draws the T mark for at least 1.15 s, then fades in 0.33 s and unmounts. A CSS fallback hides it after 3 s if JavaScript fails. The root `loading.tsx` shows the same mark, so a slow first load looks the same.
2. **Tab changes.** Each tab link carries a `tab-forward` or `tab-back` transition type. The page content slides 32 px in that direction. The header and the phone tab bar have their own view transition names, so they stay still.
3. **Car changes.** The car menu links carry `car-swap`. The content fades and rises 8 px.
4. **Pending state.** The car routes have no `loading.tsx`, so React keeps the old screen until the new one is ready. No skeleton flashes. `useLinkStatus` drives a shimmer under the tab and makes the header T mark breathe while the server renders.
5. **Live data.** `LiveRefresh` calls `router.refresh()` every 30 s while the tab is visible. NumberFlow animates each changed number.
6. **Reduced motion.** One media query stops the view transitions, the shimmer, and the mark animations.

## Insight pages

Checked on 2026-10-01 against the demo database, on desktop, phone, dark, and light.

1. **One panel shape.** Each section is a `Panel`: a 12 px card, a muted title, an optional note on the right, and "No record yet." when the data is empty.
2. **Large numbers first.** Each page opens with four large metrics. Secondary metrics use the small size.
3. **Charts.** Area for a trend, bars for counts per day, week, or month, and a line on the right axis for a second unit. Only a faint horizontal grid. A legend shows when a chart has more than one series. `niceDomain` gives five even ticks for a value axis that does not start at zero. Since 2026-11-16, a count axis shows only whole numbers: `SeriesChart` takes `wholeY`, which sets `allowDecimals={false}` on the left axis of [Recharts 3.8.0](https://unpkg.com/recharts@3.8.0/types/cartesian/YAxis.d.ts), as Battery "Charge start and end levels" does. Recharts picks its own whole steps, so the web can show `0, 3, 6, 9, 12` where the app shows `0, 2, 4, 6, 8, 10`. A month label has the full year, `Aug 2026`, and the current of a charge has the blue `--chart-1`. The app follows the same rules, with the reasons and sources in [the app charts](mobile-ui.md#charts). Two DC curves of Charging insights that start on the same day get the start time in the legend, for example `8 Nov 09:12` and `8 Nov 17:40`. Other curves keep the date. `curveLabels` in `src/lib/charge-insights.ts` gives the web and the app the same names. The second chart of Battery "Projected range" has the heading `By battery level (%)`, so each heading names the horizontal axis and its unit, as the caption of the app does.
4. **Period.** Battery habits, Stats, and Places share one segmented control. The period lives in the URL, so a link keeps it. Since 2026-11-16, a panel that does not follow the period names its own range in its title: "Charging time, last 2 years" on Charging insights, and "Software, last 12 updates" on Stats. The Report keeps its four calendar ranges, and [the Report range row of the app research](mobile-ui.md#navigation) gives the reason.
5. **Phone width.** Every page grid uses `grid-cols-1`, which is `minmax(0, 1fr)`. Without it, a Recharts wrapper keeps its first width and pushes the page 11 px wider than the phone.
6. **Advice colors only with a reference.** The level bands use one color. An LFP battery and an NMC battery need different charge limits, and the app does not know which one the car has. Since [decision 0013](../docs/decisions/0013-value-colors.md), values with a known reference get a green, default, or red tone and a tooltip. Since 2026-11-16, a value with a warning of its own gets the amber `warning` tone, as a tire with a slow-leak warning does, unless the value is already red ([decision 0029](../docs/decisions/0029-warning-tone-for-a-value.md)). The warning icon next to the leak text has the same amber, because [Apple](https://developer.apple.com/design/human-interface-guidelines/color) asks to avoid the same color for different meanings. The leak text names the tire, so the color is not the only signal ([WCAG 2.2 rule 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)). Since 2026-11-17, the light green, amber, and red are `#167c41`, `#966112`, and `#cf2828`, with the hue and the saturation of the old fill colors and a lower lightness ([decision 0044](../docs/decisions/0044-light-tones-with-text-contrast.md)). Their text has 4.78:1, 4.75:1, and 4.78:1 on the light card and 5.25:1, 5.22:1, and 5.26:1 on the light page, at least the 4.5:1 of [WCAG 2.2 rule 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for 18 px medium text. Before, the card had 2.62:1, 1.96:1, and 4.09:1. The dark values stay, with at least 5.04:1. `charge` and `chart-2` keep the green of `good`, `destructive` keeps the red of `bad`, and `chart-4` keeps the amber of `warning`, because [Apple](https://developer.apple.com/design/human-interface-guidelines/color) asks for one meaning for each color and for a light and a dark variant that both work. The fills and chart lines pass the 3:1 of [WCAG 2.2 rule 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) too. [Apple HIG: accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) and [Android: make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps) ask for the same 4.5:1 for text of this size. `mobile/src/theme/palette.test.ts` checks the ratios. Read on 2026-11-17.
7. **Share bars.** Since 2026-11-16, a share bar shows the first number of its row as a part of the whole, and the note of the panel names the quantity. "By temperature" shows the share of the distance under "Share of distance", and "By speed" shows the share of the driving time under "Share of driving time", as Battery "Time at each level" does. Before, both bars showed the consumption against the largest consumption, so a row with 5% had a longer bar than a row with 39%. A person reads the bar as the first number of the row. A consumption bar is rejected: a bar starts at zero, so 136 and 156 Wh/km look almost the same, and the chart "Efficiency and temperature" already shows the consumption on an axis that does not start at zero. Apple [Charts](https://developer.apple.com/design/human-interface-guidelines/charts) says that bar marks help people "view the relative proportions of various parts in a whole", and that a lower bound of zero can make "meaningful differences between values more difficult to discern". Apple [Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data) asks for descriptive text on a chart and for consistency across charts with a similar purpose. The row text gives the same number as the bar, so the bar is not the only carrier of the value ([WCAG 2.2 Understanding 1.3.1 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)). Read on 2026-11-16.

## Overview car on scroll

Checked on 2026-10-01 at 1440 x 900 and 390 x 844, in dark and light.

1. The name block sticks below the header while the car area collapses. The collapse distance equals the car area height, so the battery row meets the name block just when the block starts to scroll away.
2. A CSS scroll-driven animation on `scroll(root)` moves the car from its large centered place to the right of the name block, centered on that row. The range uses `100cqw` from the hero container, so it matches the car area at every width.
3. Browsers without `animation-timeline`, reduced motion in the system, and the Reduced setting all keep the static layout.
4. The glow under the car is a radial gradient. A blur filter showed a clipped rectangle at the small size.

## Settings

Checked on 2026-10-01 on the demo server, with miles, °F, psi, kPa, km/kWh, the 12-hour clock, US dates, Sunday weeks, the New York time zone, hidden maps, and the forced light theme.

1. **Save on change.** Each control saves at once through a server action. A small status chip shows "Saving", "Saved", or "Not saved". The page has no Save button.
2. **Preview first.** A preview card at the top shows a sample distance, speed, temperature, tire pressure, efficiency, cost, date, and time in the chosen formats.
3. **Controls.** A segmented control with a sliding pill for two to five choices, a native select for long lists, and a switch for on and off. Switch rows stay on one line on a phone.
4. **Theme.** Each color token uses `light-dark()`. `data-theme` on `html` forces light or dark. The `dark:` variant follows the same attribute and the system setting.
5. **Reduced motion.** `data-motion="reduced"` stops the view transitions, the CSS transitions, the chart animations, Motion, and NumberFlow.
6. **Mobile app code.** The QR code comes from a server action on a button press, so the page HTML never holds the service token. It is black on white with a quiet zone of 4 modules in both themes, because the QR standard asks for 4 modules and dark on light is the safe case for phone scanners. It hides after 2 minutes. Sources: [uqr](https://github.com/unjs/uqr), [quiet zone](https://2dtg.com/faq/quiet-zone), [QR design rules](https://www.qr-code-generator.com/blog/qr-code-design-rules/).

## Lists and focus

Checked on 2026-10-13 against the Checklist Design checklists for a data table, a table, an empty state, settings, and a tab bar, on the demo at 1440 and 390 px, in dark and light.

1. **Day lists.** Drives, Charging, and Trip group their rows by day. The day heading sticks under the header and lines up with the row content. `DayHeading` and `rowLinkClass` in `src/components/day-list.tsx` hold the shared style. A day heading shows the date and the total of the day through `DotList`, for example "Wed 21 Oct · 4 trips · 64 km", from `src/lib/day-total.ts`, the same module as the app. The date stays first and the parts stay short ([Apple HIG: lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), [Apple HIG: writing](https://developer.apple.com/design/human-interface-guidelines/writing), [WCAG 2.2 Understanding 2.4.6 Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html), read on 2026-11-16).
2. **Whole values.** A line with several values uses `DotList`, which keeps each value on one line and breaks only between values.
3. **Focus.** Every control shows a 2 px ring in the ring color on keyboard focus. A list row draws the ring inside its edge, so the sticky day heading does not cover it.
4. **Tables.** A header cell has the same padding as the cells under it, so a right-aligned header ends where its numbers end.
5. **Charger badge.** `ChargerBadge` draws the AC or DC label on every page.
6. **Open.** The lists show the last 50 drives and charges without paging. The 12 px details and the other empty lines still use the subtle text color, which is under 4.5:1 on the cards and on the page. Reset to defaults has no confirmation. Each needs a product decision.
7. **Energy units.** Since 2026-11-16, the "Energy recovered" stat of a drive shows an energy below 0.1 kWh in Wh, for example "45 Wh" above "2.5 kWh used", on the web and in the app. Every list and every total keeps kWh. [NIST SP 811 section 7.9](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-7-rules-and-style-conventions-expressing-values) asks for a prefix that keeps the number between 0.1 and 1000, and for one prefix in a table of values of one kind (read on 2026-11-16). `energyFine()` in `src/lib/format.ts` holds the rule ([decision 0031](../docs/decisions/0031-small-energy-in-watt-hours.md)).
8. **Values that do not apply.** Since 2026-11-16, the trip page leaves out "Charging cost" when the trip has no recorded cost, as the app does. A missing measurement keeps "—" in its fixed place: "Consumption" and "Battery" of a trip, the heroes of Battery, Stats, and Places, and the idle table of Battery. Four reasons: the web and the app then agree ([WCAG 2.2 Understanding 3.2.4 Consistent Identification](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html)). The stat does not apply to a trip without a charge, so it is not a missing measurement. The same page already shows the "+N kWh added" detail only with a charge. The stat is the seventh of eight, so the grid of 2 or 4 columns gets no hole in the middle: with 7 stats, only the last cell of the last row stays empty. [Apple HIG: Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) asks for succinct text that is easy to read and scan, and [Apple HIG: Writing](https://developer.apple.com/design/human-interface-guidelines/writing) asks that each word earns its place. Rejected: "—" with the detail "No charge on this trip", because it is wrong for a charge without a price and the web then differs from the app. Rejected: a check for `charges > 0`, because a charge without a cost still gives "—" without a reason. Read on 2026-11-16. [Decision 0032](../docs/decisions/0032-no-empty-or-repeated-values-on-the-detail-screens.md) holds the rule.
9. **Empty state of a panel.** Since 2026-11-17, `PanelNote` and the empty lines of the Live panel and of Lock history use `text-muted-foreground`, as `EmptyState` and the empty state of a panel in the app do. The text is 14 px regular, which is not large text, so it needs 4.5:1 ([WCAG 2.2 Understanding 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). The subtle color has 3.28:1 on the page and 2.98:1 on the card in light, and 3.83:1 and 3.45:1 in dark. The muted foreground has 6.50:1 and 5.91:1 in light, and 7.42:1 and 6.68:1 in dark. [Apple HIG: accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) asks for 4.5:1 for text up to 17 pt, in light and in dark. The panel note stays centered in its panel, so its position tells it from a detail line ([WCAG 2.2 Understanding 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)). The color tokens stay. Read on 2026-11-17.

## Sign-in forms and the calendar panel

Checked on 2026-10-18 on the demo at 1280 and 390 px, in dark and light.

1. **One card.** `AuthCard` holds the setup, sign-in, invite, and reset forms: one column, the title and one sentence of intro, the form, and the error or the result under it. Apple's and Material's sign-in guidance both ask for one task per screen and no navigation around it, so the card has no tab bar and no car switcher.
2. **Fields.** `TextField` in `auth/fields.tsx` pairs each input with a visible label through `htmlFor` and `useId`, and puts the hint in `aria-describedby`, not inside the label, so a screen reader reads the name first (WCAG 2.2, 1.3.1 and 3.3.2). The `autoComplete` tokens `username`, `current-password`, and `new-password` let password managers fill and save. The password rule shows before the first try, because WCAG 3.3.2 asks for the instruction up front.
3. **Submit.** `SubmitButton` reads `useFormStatus` and disables itself while the action runs, with the same height and the Tesla blue of the other primary buttons. The result message is a live region (`role="status"`), the error an `alert`.
4. **Calendar panel.** `CalendarLinkPanel` follows the pairing panel of Settings: one button makes the link, the link shows once with a `webcal:` subscribe link, and a sentence says that the link is a key. The link is never kept in the page after a reload.

Sources: [Apple HIG, Entering data](https://developer.apple.com/design/human-interface-guidelines/entering-data), [Material 3, Text fields](https://m3.material.io/components/text-fields/guidelines), [WCAG 2.2, 3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions), [React, useFormStatus](https://react.dev/reference/react-dom/hooks/useFormStatus).

## Disclosure and copy

Checked on 2026-10-21 on the demo at 1280 and 390 px, in dark and light.

1. **Lock history.** The Overview panel lists the latest 5 changes, then a **Show N more** button that extends the list in place and reads **Show fewer** once open. `ShowMore` is a small client component: the first rows, the rest when open, and the button always last, with `aria-expanded` as the WAI-ARIA disclosure pattern asks. A native `details` element was tried first and dropped, because its `summary` must precede the content, which left "Show fewer" in the middle of the open list. The app does the same with a secondary button and local state.
2. **Copy field.** `CopyField` shows a one-time value (an invite link, a script token, a calendar link) in a bordered mono field with a copy button. The button has a visible icon and an `aria-label`, swaps to a check mark for 2 seconds, and announces "Copied" in a live region (WCAG 4.1.3 status messages). The text stays selectable and breaks at any character, because the Clipboard API works only on `https` and `localhost`; when it fails, the button selects the text instead.

3. **Calendar scope.** The calendar panel asks what the feed shows (drives and charges, drives only, charges only) with the native `Select` of Settings, the same control as the time zone and the currency, in a `SettingRow` with a visible label and a hint. A select fits three mutually exclusive choices that rarely change; the segmented `Choice` of Settings is for choices the person flips often. The choice goes into the link, so each subscription keeps its own, and the calendar name carries it.

Sources: [MDN, details](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details), [WAI-ARIA APG, Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), [WCAG 2.2, 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages), [MDN, Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API).

## Year in review

Checked on 2026-10-18 on the demo at 1280 and 390 px, in dark and light, with metric and with US settings.

1. **Place.** The page hangs off Stats at `/stats/year`, with a back link, like Charging insights and Report hang off their tabs. The tab bar keeps five data tabs. Stats links to it with a card button next to the period control, like the Insights and Report buttons.
2. **Year picker.** `SegmentedLinks` with one link for each year that has a drive or a charge, newest first. The current year in the user's time zone is the default, and the newest year with data stands in when the current year has none. The active year carries `aria-current="page"`, and each link is 32 px high, above the 24 px of WCAG 2.2 target size.
3. **Many years.** Apple suggests about five segments on iPhone, and a car that TeslaMate has logged since 2019 has eight years. `SegmentedLinks` now wraps its links inside the screen width with `max-w-full flex-wrap`, so no year moves off the screen and the page never scrolls sideways, which WCAG 2.2 reflow asks for at 320 px. The period control has five short links and stays on one line.
4. **Shared parts.** `StatsTotals` holds the eight figures of Stats, and `VisitedPlaces` holds the most visited list of Places. The year page uses both, so the figures read the same on the three pages.
5. **Month chart.** Bars for the distance of each month, the pattern for counts per day, week, or month. Records name the busiest month in full. Since 2026-11-16, the axis label is `Sep 2026`, because the old label `Sep 26` read as a date.
6. **Records.** One row each for the busiest month, the busiest day, the longest drive, and the biggest charge. A row links to the day in Timeline, the drive, or the charge, and a row without a page keeps the same right edge.
7. **Places.** A list without a map, so the map setting does not apply.

Sources: [Apple segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls), [WCAG 2.2 reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), [WCAG 2.2 target size (minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [WAI-ARIA `aria-current`](https://www.w3.org/TR/wai-aria-1.2/#aria-current), and the Next.js 16.3.8 `page.md` guide on `searchParams` in `node_modules/next/dist/docs/`.

## Timeline

Since 2026-11-16, the web Timeline and the Today card of the car page share these facts with the mobile app.

1. **Key.** `DayStripLegend` takes its entries from `dayLegend()` in `src/lib/timeline-view.ts`, the same function as the app answer. It names the five colors (Driving, Charging, Awake, Asleep, Offline) and adds "Now", a thin bar in the foreground color, when the current time is inside the day. Offline time is amber (`bg-warning`), as on the TeslaMate dashboard "States", so a day offline no longer looks like a day without data ([decision 0035](../docs/decisions/0035-offline-time-on-the-hour-strip.md)). The Today card of the car page shows the same key under its strip. Before, the "now" line had no label, and the Today card had no key ([WCAG 2.2 Understanding 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [Apple HIG: charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)).
2. **Quiet day.** A day without a drive and a charge shows a card link under the header: "No drive and no charge on this day" and "Open the last day with one: …". It opens `?day=` of the last earlier day with a drive or a charge, from `lastActivityBefore()` in `src/lib/timeline-data.ts`. The metrics show only the share of sleep or of offline time, or nothing when the day has no record, so the page shows no row of zeros. The page still opens on today, so the "now" line shows and "Day after" stays off.
3. **Stepper.** The header keeps the date, "Today" on an earlier day, and the two chevron links. The app copies this row. [Decision 0034](../docs/decisions/0034-the-timeline-opens-on-today-and-links-a-quiet-day.md) gives the reasons.
4. **Rest share.** The fourth metric shows the larger share of sleep or of offline time under its own name, "Asleep" or "Offline". `restShare()` in `src/lib/timeline-view.ts` gives it to the page and to the app answer.
5. **Live header.** The Live card of the car page says "Feed connected" or "Feed offline", so the state of the MQTT feed does not read as the state of the car. Before, "Offline" named both.

## Every road driven

Checked on 2026-10-18 on the demo at 1280 and 390 px, in dark and light, with maps on and off.

1. **One layer.** `DrivenMap` in `src/components/maps.tsx` draws all drives as one `MultiLineString` through the mapcn `MapGeoJSON` part: one GeoJSON source and one line layer, 2 px Electric Blue at 75% opacity, with no markers. The trip map keeps one `MapRoute` for each drive, which adds a source and a layer for each line and does not scale to a lifetime. MapLibre cuts a GeoJSON source into tiles in its worker and simplifies each line there with Douglas-Peucker, `tolerance` 0.375 by default.
2. **Sampled on the server.** The page never sends every position. Drives between the same two places, about 500 m cells in either direction, keep their three latest drives. The query then takes every nth position of those drives, so that about 10,000 remain, plus the start and end of each drive. The server drops points closer than 50 m to the last kept one and thins each drive by the same share until the map holds at most 10,000 points. A drive that falls under two points is left out. The demo sends 3,730 points, and a generated history of 2,400 days with 406,281 positions sends 3,754.
3. **Lifetime.** The map shows all records whatever the period of the page, and says so. The counts and lists of countries, states, and cities follow the period.
4. **Maps off.** With maps off in Settings, the page runs no position query and sends no coordinate. The card shows the same note as the other maps.
5. **Access.** The map is a picture of the roads. The counts and the lists of countries, states, and cities next to it carry its information as text, and the card heading names it (WCAG 1.1.1). The zoom buttons give a single-pointer way to zoom, and cooperative gestures keep one finger and the scroll wheel for the page (WCAG 2.5.7).
6. **Open.** Older roads between two places that the car now drives another way do not show. The query reads the positions of the chosen drives twice, once to count and once to sample.
7. **Labels.** Since 2026-11-16, the route line of a drive, a trip, and the Report lies under the label layers of the CARTO style. `MapRoute` gets `beforeId={labelLayer}`, the layer `watername_ocean`. In Dark Matter and Positron it starts the last block of 27 `symbol` layers, so the line lies above the roads and under the names. Apple names "Above roads" as the default level of an overlay, and "Above labels" hides everything beneath it. The markers stay on top. When a style has no such layer, `resolveBeforeId` in mapcn draws the line on top. `DrivenMap` keeps its layer on top, because its mapcn part `MapGeoJSON` passes `beforeId` to MapLibre without that check, and the repository does not edit `src/components/ui/map.tsx`. The app draws "Every road driven" with `RouteMap`, so there the lines lie under the names. [Decision 0038](../docs/decisions/0038-value-notes-route-under-labels-and-back-from-a-quick-action.md) has the reasons.

Sources: [MapLibre style spec, sources](https://maplibre.org/maplibre-style-spec/sources/), [Mapbox, working with large GeoJSON sources](https://docs.mapbox.com/help/troubleshooting/working-with-large-geojson-data/), [WCAG 2.2 Understanding 1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), [WCAG 2.2 Understanding 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements), [TeslaMate Grafana dashboards Visited and Locations](https://github.com/teslamate-org/teslamate/tree/main/grafana/dashboards), [Apple HIG: maps](https://developer.apple.com/design/human-interface-guidelines/maps) and [MapLibre style specification: layers](https://maplibre.org/maplibre-style-spec/layers/), read on 2026-11-16 for the labels.

## Activity island

Checked on 2026-11-25 on the demo at 390 and 1280 px.

1. **Source.** The island copies the look and the motion of `ActivityIsland` in Atlas web: a black pill, 36 px high, a spring of 0.5 s with a bounce of 0.28, and a cross-fade of the content. My Tesla keeps only the pill. It leaves out the drag to an edge of the screen and the open view of Atlas.
2. **Content.** The pill shows one activity of the live feed: a drive, a charge, or a software update, in this order. `islandActivity()` in `src/lib/live/island.ts` picks it on the server and formats it with the Settings. An update shows its progress as a ring around the icon. The leading icon and the trailing value read as one fact, as Apple asks for the compact presentation of a Live Activity.
3. **Place.** The pill sits at the top center of each car page, in a second row of the sticky header, under the tab navigation. So it stays in view on scroll and covers no title. The row shows only while there is an activity. A tap opens the Overview with the Live card.
4. **Color.** The pill is black in both themes and sets `color-scheme: dark`, so the tone tokens take their dark values. The value text is white at 70% or the dark green. The icon is Electric Blue, about 4:1 on black, over the 3:1 of WCAG 1.4.11.
5. **Motion.** Motion animates the size, the entry, and the exit. `MotionConfig` of the Reduced setting and of the system setting stops these animations. The ring uses a CSS transition, which `data-motion="reduced"` stops.
6. **Access.** The pill is one link with a label such as "Update ready, 2026.32.6. Open the live status". It is 36 px high, over the 24 px of WCAG 2.5.8. It is not a live region, because a value change every few seconds is noise for a screen reader.

Sources: [Apple HIG: Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities), [Motion: layout animations](https://motion.dev/docs/react-layout-animations), [WCAG 2.2 Understanding 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [WCAG 2.2 Understanding 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), read on 2026-11-25. [Decision 0045](../docs/decisions/0045-an-activity-island-for-live-activities.md) has the reasons.

## Rejected

| Option | Reason |
| --- | --- |
| Aceternity UI, Magic UI, React Bits | Marketing effects. The Tesla style forbids decoration. |
| Tremor | A second design language on top of shadcn/ui |
| MUI, Ant Design, Mantine | Heavy, with their own visual language |
| GSAP, Lenis | View transitions and Motion cover the need. The dashboard has no long scroll. |
| A `loading.tsx` under each car route | It shows a skeleton for 50 to 100 ms on each tab change, which looks like a flicker |

## Measured

Local production build against a TeslaMate database through an SSH tunnel, 2026-10-01:

- A tab change from Overview to Drives took 120 ms from click to heading.
- Every route answered in 5 to 112 ms.
- The splash covered the header during the first transition after one fix.

## Open

1. `/cars/9` answers 200 with the not-found page, because the root `loading.tsx` starts the stream before `notFound()` runs.

## Car renders

Checked on 2026-10-01. Tesla's compositor draws a car from option codes: `https://static-assets.tesla.com/configurator/compositor`, and `https://static-assets.tesla.com/v1/compositor/` for the older cars. TeslaMate stores the model, exterior color, wheel type, trim badging, and marketing name, not the option codes. `src/lib/car-image.ts` maps those fields to codes with the verified tables of [tn9design/tesla-vehicle-config-decoder](https://github.com/tn9design/tesla-vehicle-config-decoder).

| Car | TeslaMate fields | Codes |
| --- | --- | --- |
| A 2025 Model Y | Y, StealthGrey, Aperture18, badge 50 | `$MTY61,$PN01,$WY18P,$IBB3` |

1. The color and the wheel type pick the generation. Aperture, Photon, Crossflow, Helix, and Arachnid are the 2025 Model Y. Gemini, Apollo, Induction, and Uberturbine are the 2020-2024 Model Y on `v1/compositor`. Pinwheel, Stiletto, Sport, and the 20 inch Uberturbine are the 2017-2023 Model 3 on `v1/compositor`, with a paint and a wheel code only. Photon, Glider, Nova, Helix 19, Prismata, and Warp are the 2024 Model 3.
2. A badge that ends in `d` picks the all-wheel-drive trim.
3. `bkba_opt=1` gives a transparent PNG, 1440 x 810.
4. An unknown code returns HTTP 412. The page hides the image when it fails to load.
5. The browser loads the render directly, with `unoptimized` on `next/image`. Tesla sees the browser address and the car configuration. Akamai refuses a browser `User-Agent` sent by curl or Node.js, not the tools themselves. [Car images](car-images.md) explains why My Tesla keeps the direct link.
6. The codes `MTY68`, `MTY78`, and `MTY85` also render with the Aperture wheels, and look the same at this angle. One of them can be the Model Y Standard from late 2025. The table keeps the verified `MTY61`.
7. Checked on 2026-10-14 with the names that TeslaMate users report in [vide/matedroid](https://github.com/vide/matedroid/blob/main/docs/ASSETS.md). TeslaMate writes some names in two ways, such as `BlackDiamond` and `StealthGray`, and it can add an ending to a wheel name, such as `Pinwheel18CapKit` and `Apollo19MetallicShadow`. The table matches the start of the wheel name, the longest name first.
8. A wheel name can fit two generations: `Uberturbine21` is the 2020-2024 Model Y Performance and the 2025 one. The first generation with both the color and the wheel wins, and the older one comes first. A white 2025 Performance then shows the older body.
9. An unknown wheel shows the usual wheels of the newest generation that has the color.
10. The 138 addresses that the table makes for these names were loaded: 136 gave a render. Marine Blue with the 18 inch wheels gives HTTP 412, and Tesla does not sell it.
11. `v1/compositor` answers 200 with a black shape for a color that it does not know, such as `PN01` on a Model S. Checked on 2026-10-18: Model S, Model X, and the Cybertruck have tables too, and [Car images](car-images.md) lists every model, color, and wheel with its source and result.

## CARTO basemaps key

Checked on 2026-10-18. CARTO asks for a free key on its basemaps: a raster tile without a key shows "API KEY REQUIRED", and the vector styles and tiles that My Tesla uses still answer without one, but CARTO says the vector maps come next. The key goes in the `key` query parameter of every style, tile, glyph, and sprite request under `basemaps.cartocdn.com`. Keys registered before 23 September 2026 work as they are until 30 November 2026. The free tier allows 5 million requests a month for non-commercial use.

1. **Optional.** `CARTO_BASEMAPS_KEY` turns the key on. Without it nothing changes.
2. **Every request.** The style URL alone is not enough, because the style links to the tile list, the tiles, the glyphs, and the sprites. The web map adds the key with the MapLibre `transformRequest` option, and the app with `TransformRequestManager.addUrlSearchParam` of `@maplibre/maplibre-react-native` 11, both only for `https` URLs on `cartocdn.com`.
3. **Public.** The key reaches each browser through the car layout and each phone through the Settings answer of the app API. A basemap key is public by nature, as in the CARTO samples for MapLibre GL JS.
4. **Checked.** With a placeholder key, every CARTO request of the Places page (style, sprites, tile list, tiles, and glyphs) carried it, and CARTO still answered 200, so an unknown key is not refused yet. The maps of the app drew on iOS and Android with the key set.

Sources: [CARTO: request an API key for basemaps](https://www.carto.com/basemaps/apikey/), [CARTO basemaps docs](https://docs.carto.com/carto-for-developers/basemaps), [MapLibre GL JS `transformRequest`](https://maplibre.org/maplibre-gl-js/docs/API/type-aliases/MapOptions/#transformrequest), [Home Assistant report of the key message, August 2026](https://community.home-assistant.io/t/carto-com-maps-requires-an-api-key/1022703).

## December recap on Overview (2026-12-16)

Use one link with the action and year in its name. Keep the Year report in its usual place. Turn off prefetch on the [Next.js Link](https://nextjs.org/docs/app/api-reference/components/link) so Overview does not start the annual queries.

Open a full-screen dialog to keep keyboard focus in the story. Keep Close in reach. Escape returns from the summary or closes the story. Follow [Apple Modality](https://developer.apple.com/design/human-interface-guidelines/modality) and [Material 3 Dialogs](https://m3.material.io/components/dialogs/guidelines).

Give each control at least 48 CSS pixels. Support arrow keys and separate buttons for drivers who cannot swipe. Keep automatic updates out of the live region. A hold stops playback. The Pause button keeps it off after release. Switch to manual steps for reduced motion. See the [WAI carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) and [WCAG 2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

Use [Next.js Image](https://nextjs.org/docs/app/api-reference/components/image) with `unoptimized` and a direct Tesla URL. This keeps the original transparent PNG. Measure the space in the story and fit the complete car with a single scale factor. Display one ready image at a time to prevent double outlines. Do not move or warp the pictures. See [Apple Images](https://developer.apple.com/design/human-interface-guidelines/images) and [WCAG Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

## Web framework update (2026-12-16)

Use Next.js 16.4.5 for the [security fixes](https://github.com/vercel/next.js/releases/tag/v16.4.5). Keep [partial prefetching](https://nextjs.org/docs/app/api-reference/config/next-config-js/partialPrefetching) off to keep the existing behavior of links. The recap still waits for a tap before it requests the story. Check both the server build and the [static export](https://nextjs.org/docs/app/guides/static-exports).

Keep Pause and the separate controls for each direction. Check the story with reduced motion on. See [Apple Motion](https://developer.apple.com/design/human-interface-guidelines/motion), [Material accessible design](https://m3.material.io/foundations/accessible-design/overview) and [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide).
