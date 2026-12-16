# 0046: A December recap for each car

Date: 2026-12-16

Status: Accepted

## Context

The Year page lets a driver inspect past years. The driver also wants a short story about the current year with a collection of badges. A large set of power samples can take time to read.

## Decision

1. Show **Play my {year} recap** on Overview from December 1 through December 31. Use the time zone from Settings. Keep Year available all year.
2. Read the data when the driver opens the recap. Check the session and the car first. Check the month on the server before the queries. Do not prefetch the page or run the live refresh timer on it.
3. Use the start of each drive or charge to place it in the year. Count only records that end by the time of the request. Count updates by the date they finish. Keep the year empty if it has no records.
4. Use one server function to build the chapters and the monthly rows for both apps. Send counts of places and cities. Keep addresses and route keys on the server.
5. Use the current charge cost rules. Distinguish a free charge from one with no price. Report how many prices come from estimates. Compare the median of the last five usable capacity estimates with the best estimate this year.
6. Estimate energy recovery from the negative part of each pair of power readings. Split the interval where power changes sign. Skip gaps over five minutes. Omit the result if the query reaches the database time limit.
7. Compute 18 badges from the records in time order. Use the first date that meets each rule. Test thresholds before rounding or unit conversion. Require a full set of range gains for the range badge. Require matching Tesla type and brand on a fast charge with no conflicting samples for network badges.
8. Open the story in a full-screen view. Give each chapter a progress bar and 7.2 seconds. Keep Previous, Next, Pause, Close and the summary in reach. Stop playback when the app loses focus. With reduced motion, let the driver advance each chapter.
9. Request the same body, paint and wheels as Overview from Tesla. Use the front three-quarter, side and rear three-quarter views where available. Hide all views when the driver hides the car. See [the source checks](../../research/car-images.md#december-recap-views).
10. Keep the original aspect ratio. Change the view at a chapter boundary. Keep a complete image on screen while another loads. Use the Overview image as the first fallback. The figures work even if Tesla sends no images.
11. Keep the 18 badge images in `public/recap`. Do not store the Tesla images in the repository.

## Effects

The server stores no badge history. Corrections to past records can change the badges. Both apps use the same chapter order and image positions. The app needs an updated server for the recap. It uses the existing image component on each platform.
