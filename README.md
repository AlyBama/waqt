# Waqt — prayer-aware meeting planner

Waqt finds meeting times that respect prayer, across cities and time zones.
Add the people in the meeting, set each person's city and working hours, and Waqt
returns the windows where everyone is free and no prayer window is in the way —
with each person's own local time, a calendar invite, and a shareable link.

**Live app:** _(filled in after the Amplify deploy)_
**Category:** #workplace-efficiency — AWS Amplify "Amplify Your Ideas" hackathon

## Why

A prayer takes fifteen minutes, five times a day, and the times move every day.
Muslim professionals working across time zones do the arithmetic by hand, or
quietly skip the meeting, or quietly skip the prayer. Calendar tools know about
time zones but nothing about prayer, so the cost lands on the person rather than
the planner.

Waqt moves that cost into the tool: it treats each prayer as a fixed block in the
day (plus a configurable window for wudu and the prayer itself), intersects the
working hours of everyone in the meeting, and offers the times that survive.

## What it does

- Prayer times for 98 cities, computed on the device from the sun's position —
  no API, no key, no server call.
- Six calculation methods (Egyptian, Umm al-Qura, MWL, ISNA, Karachi, Diyanet),
  and a Standard/Hanafi switch for Asr.
- Working hours per person, in each person's own time zone.
- Shared free windows and suggested slots for the whole group.
- Friday khutbah window blocked as well (30 minutes before Dhuhr, 60 after).
- A "check a time" box: type 14:30 and see whether it collides with a prayer.
- A day timeline: free windows in teal, prayer windows in amber.
- `.ics` download per slot, with every participant's local time in the description.
- A shareable link that encodes the whole plan in the URL — no account, no database.
- English and Arabic (full RTL), light and dark.

## How it works

`src/lib/astro.ts` computes the sun's declination and the equation of time from
the Julian day (NOAA/Meeus low-precision series), then converts the required
altitudes into hour angles: Fajr and Isha at the method's depression angle,
sunrise and sunset at -0.833°, Asr from the shadow factor, Dhuhr at solar noon
plus a minute. Everything is produced as absolute UTC instants, so daylight
saving, and the gap between a city's wall clock and UTC, are handled by the
browser's own time zone database rather than by arithmetic we would get wrong.

`src/lib/planner.ts` converts each person's working hours into absolute instants
(`zonedToUtc`, which resolves the offset by iterating the IANA zone), subtracts
the prayer blocks, and intersects the results across everyone in the meeting.

The UI is React + TypeScript, built with Vite. There is no backend: the plan
travels in the URL fragment, so a shared link works without an account and
nothing about the meeting ever leaves the browser.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Deploy

The app is deployed with the AWS Amplify skill for the AWS Agent Toolkit:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify
aws amplifygen3 create --name waqt
aws amplifygen3 deploy
```

## Cost

Amplify Hosting on the Basic plan: $0. The app is a static bundle (about 57 KB
gzipped) with no backend, no database, no functions and no external API calls,
so it sits inside the free tier's build minutes and GB-served allowance.

## Accuracy

Prayer times are astronomical approximations, good to about a minute at
moderate latitudes. They are a planning aid, not a substitute for the mosque or
a local calendar: a local authority may use slightly different angles or add a
safety margin. High-latitude cities where the sun never reaches the required
angle are reported as unavailable rather than guessed.

## License

MIT.
