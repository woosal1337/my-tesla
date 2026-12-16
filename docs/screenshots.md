# My Tesla screenshots

[Web dashboard](#web-dashboard) · [Mobile app](#mobile-app) · [Mobile browser](#mobile-browser) · [December recap](#december-recap)

These screens show Juniper, the demo Model Y. The [demo](demo-site.md#run-it-locally) uses synthetic records around Phoenix, Arizona. Select an image to open it at full size.

## Web dashboard

[Web 2.5.0](https://github.com/woosal1337/my-tesla/releases/tag/v2.5.0) runs on your server. The Overview shows the current charge and the time left. The [activity island](live-status.md#activity-island) keeps that estimate in view as you change pages.

<table>
  <tr>
    <th width="50%">Light theme</th>
    <th width="50%">Dark theme</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/overview-light.png"><img src="images/screenshots/overview-light.png" alt="Overview in light mode with the charge at 80% and a 90% limit"></a></td>
    <td><a href="images/screenshots/overview-dark.png"><img src="images/screenshots/overview-dark.png" alt="The same car and charge in dark mode"></a></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%">Live status</th>
    <th width="50%">Timeline</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/live-dark.png"><img src="images/screenshots/live-dark.png" alt="Live tiles, the daily timeline, tire pressures and the parked car"></a></td>
    <td><a href="images/screenshots/timeline-dark.png"><img src="images/screenshots/timeline-dark.png" alt="Daily totals and the times when Juniper drove, charged or parked"></a></td>
  </tr>
</table>

### Drives and charging

Find a trip under its day in **Drives**. Open one leg for its route and GPX file. The **Report** combines routes for a date range. **Charging** lists each session and the energy added per day.

<table>
  <tr>
    <th width="50%">Drives</th>
    <th width="50%">Route report</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/drives-dark.png"><img src="images/screenshots/drives-dark.png" alt="Trips with the total distance for each day"></a></td>
    <td><a href="images/screenshots/report-dark.png"><img src="images/screenshots/report-dark.png" alt="Seven days of routes and the totals for the selected period"></a></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%">One drive</th>
    <th width="50%">One charge</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/drive-dark.png"><img src="images/screenshots/drive-dark.png" alt="The route from the office to home across Phoenix"></a></td>
    <td><a href="images/screenshots/charge-dark.png"><img src="images/screenshots/charge-dark.png" alt="A 39 minute charge at the Flagstaff Supercharger from 13% to 92%"></a></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%">Charging history</th>
    <th width="50%">Charging insights</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/charging-dark.png"><img src="images/screenshots/charging-dark.png" alt="Charging sessions with levels, duration and energy"></a></td>
    <td><a href="images/screenshots/charge-insights-dark.png"><img src="images/screenshots/charge-insights-dark.png" alt="Charging costs, AC and DC totals and two DC power curves"></a></td>
  </tr>
</table>

### Battery, travel and settings

Set a period on **Battery**, **Stats** or **Places**. For a calendar year, open **Stats → Year in review**. This report stays available after the December recap ends.

<table>
  <tr>
    <th width="50%">Battery</th>
    <th width="50%">Stats</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/battery-dark.png"><img src="images/screenshots/battery-dark.png" alt="Estimated battery health and capacity over time"></a></td>
    <td><a href="images/screenshots/stats-dark.png"><img src="images/screenshots/stats-dark.png" alt="Distance for each day with energy and cost totals"></a></td>
  </tr>
</table>

<table>
  <tr>
    <th width="50%">Places</th>
    <th width="50%">Year in review</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/places-dark.png"><img src="images/screenshots/places-dark.png" alt="A map of destinations and charging sites in Arizona"></a></td>
    <td><a href="images/screenshots/year-dark.png"><img src="images/screenshots/year-dark.png" alt="Distance per month and year totals for energy and charging"></a></td>
  </tr>
</table>

[Open the web Settings screenshot](images/screenshots/settings-dark.png) · [Read about units and preferences](configuration.md)

## Mobile app

The [iOS and Android app](mobile.md) uses version **1.0.0** in the [Expo config](../mobile/app.config.ts). These captures come from an iPhone simulator running the mobile source from v2.5.0. The app reads a local demo server. The five tabs are **Overview**, **Drives**, **Charging**, **Insights** and **Settings**.

### Overview

Open **Status** for the Live card and tire pressures. **Location** shows the parked car when maps are on.

<table>
  <tr>
    <th width="33%">Overview</th>
    <th width="33%">Status</th>
    <th width="33%">Location</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/overview-dark.webp"><img src="images/screenshots/ios/overview-dark.webp" alt="Car image with charge, security state and quick actions"></a></td>
    <td><a href="images/screenshots/ios/status.webp"><img src="images/screenshots/ios/status.webp" alt="Locks, charge limit, timeline and tire pressures"></a></td>
    <td><a href="images/screenshots/ios/location.webp"><img src="images/screenshots/ios/location.webp" alt="Parked car on a map and the Open in Maps button"></a></td>
  </tr>
</table>

### Drives

A trip can include several drives. The example round trip covers 11 km with a stop at Tempe Marketplace.

<table>
  <tr>
    <th width="33%">Drives</th>
    <th width="33%">Trip</th>
    <th width="33%">Drive</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/drives.webp"><img src="images/screenshots/ios/drives.webp" alt="Daily groups of drives and trips"></a></td>
    <td><a href="images/screenshots/ios/trip.webp"><img src="images/screenshots/ios/trip.webp" alt="Round trip with a stop at Tempe Marketplace"></a></td>
    <td><a href="images/screenshots/ios/drive.webp"><img src="images/screenshots/ios/drive.webp" alt="A single route with the Share GPX button"></a></td>
  </tr>
</table>

<table>
  <tr>
    <th width="33%">Timeline</th>
    <th width="33%">Report</th>
    <th width="33%">Year in review</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/timeline.webp"><img src="images/screenshots/ios/timeline.webp" alt="Drive and charge events on the selected day"></a></td>
    <td><a href="images/screenshots/ios/report.webp"><img src="images/screenshots/ios/report.webp" alt="Range totals with separate exports for drives and charges"></a></td>
    <td><a href="images/screenshots/ios/year.webp"><img src="images/screenshots/ios/year.webp" alt="Monthly distance and annual records"></a></td>
  </tr>
</table>

### Charging

Open a charge for the power curve and the change in battery level. Choose **Charging insights** to compare more than one session.

<table>
  <tr>
    <th width="33%">Charging</th>
    <th width="33%">Session</th>
    <th width="33%">Insights</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/charging.webp"><img src="images/screenshots/ios/charging.webp" alt="Daily energy totals and charge levels"></a></td>
    <td><a href="images/screenshots/ios/charge.webp"><img src="images/screenshots/ios/charge.webp" alt="47.8 kWh added at the Flagstaff Supercharger"></a></td>
    <td><a href="images/screenshots/ios/charge-insights.webp"><img src="images/screenshots/ios/charge-insights.webp" alt="DC charging curves and charging cost per 100 km"></a></td>
  </tr>
</table>

### Insights and Settings

**Insights** puts three web pages in one tab. Change the period to see how your results vary.

<table>
  <tr>
    <th width="33%">Battery</th>
    <th width="33%">Stats</th>
    <th width="33%">Places</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/battery.webp"><img src="images/screenshots/ios/battery.webp" alt="Battery health, capacity and charge cycles"></a></td>
    <td><a href="images/screenshots/ios/stats.webp"><img src="images/screenshots/ios/stats.webp" alt="Distance, energy use and the link to Year in review"></a></td>
    <td><a href="images/screenshots/ios/places.webp"><img src="images/screenshots/ios/places.webp" alt="Counts of places and a map of visits"></a></td>
  </tr>
</table>

Change **Appearance** on the phone to choose a theme for that device. Your units and time zone also apply on the web.

<table>
  <tr>
    <th width="33%">Light theme</th>
    <th width="33%">Settings</th>
    <th width="33%">Dark theme</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/overview-light.webp"><img src="images/screenshots/ios/overview-light.webp" alt="Overview on an iPhone in light mode"></a></td>
    <td><a href="images/screenshots/ios/settings.webp"><img src="images/screenshots/ios/settings.webp" alt="Theme options and a preview of the selected units"></a></td>
    <td><a href="images/screenshots/ios/overview-dark.webp"><img src="images/screenshots/ios/overview-dark.webp" alt="Overview on an iPhone in dark mode"></a></td>
  </tr>
</table>

## December recap

Between December 1 and 31, open the recap from **Overview**. Pause on a chapter or skip to **View summary**. The same server calculates the figures and the first date for each badge on both platforms.

<table>
  <tr>
    <th width="50%">Web story</th>
    <th width="50%">Web summary</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/story-dark.png"><img src="images/screenshots/story-dark.png" alt="The first chapter of the year with total distance and time on the road"></a></td>
    <td><a href="images/screenshots/badges-dark.png"><img src="images/screenshots/badges-dark.png" alt="A collection of 18 badges and a table of monthly totals"></a></td>
  </tr>
</table>

<table>
  <tr>
    <th width="33%">Distance</th>
    <th width="33%">Biggest day</th>
    <th width="33%">Busiest hour</th>
  </tr>
  <tr>
    <td><a href="images/screenshots/ios/recap.webp"><img src="images/screenshots/ios/recap.webp" alt="The front view of Juniper and the total distance"></a></td>
    <td><a href="images/screenshots/ios/recap-side.webp"><img src="images/screenshots/ios/recap-side.webp" alt="The side view and a 360 km day"></a></td>
    <td><a href="images/screenshots/ios/recap-rear.webp"><img src="images/screenshots/ios/recap-rear.webp" alt="The rear view and the most common start time"></a></td>
  </tr>
</table>

[See the Open Road badge on iPhone](images/screenshots/ios/badge-detail.webp) · [How the recap works](decisions/0046-december-recap.md)

## Mobile browser

These captures show the web dashboard at 390 pixels wide. The browser gives **Battery**, **Stats** and **Places** their own tabs. The native app groups them under **Insights**.

<p align="center">
  <a href="images/screenshots/phone-overview.png"><img src="images/screenshots/phone-overview.png" width="40%" alt="Mobile browser with the Overview, charging island and seven tabs"></a>
  <a href="images/screenshots/phone-charging.png"><img src="images/screenshots/phone-charging.png" width="40%" alt="Charging history in the mobile browser with links to Insights and CSV"></a>
</p>

[Back to My Tesla](../README.md) · [Install the server](installation.md) · [Pair a phone](mobile.md#sign-in-to-a-real-server)
