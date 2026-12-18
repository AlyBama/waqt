# Waqt: a meeting planner that knows when people pray

**Category:** #workplace-efficiency

Every Muslim professional I know has done this arithmetic in their head: the standup is at 11:30, Dhuhr is at 11:52, the meeting runs forty minutes, so either I leave early or I pray late. Five times a day, every day, and the times move by a minute or two each day with the sun. Nobody puts that on the calendar, because calendar tools understand time zones and nothing else.

Waqt is a small web app that fixes one part of that. You add the people in a meeting, each with their city and their working hours. Waqt computes each city's prayer times for the day, blocks a window around each prayer, intersects everyone's working hours across time zones, and shows the times that survive — with each person's own local clock beside every slot, a calendar file for the one you pick, and a link you can send to the rest of the team.

## Why this, and why now

The gap is not prayer times. There are excellent prayer-time apps. The gap is that prayer time is a *scheduling constraint*, and scheduling tools have no concept of it. The cost of that gap is paid quietly by the person who prays: they join late, leave early, or skip. Making the constraint visible to the whole team moves the cost from the individual to the plan, which is where it belongs.

I also wanted a category of app where the free tier is genuinely enough. Waqt is a static bundle of about 57 KB gzipped. It makes no API calls, holds no accounts and stores nothing on a server: the whole plan travels in the URL fragment, so a shared link works without a database.

## What it does

- Prayer times for 98 cities, computed on the device from the sun's position — no API key, no network request, works offline.
- Six calculation methods (Egyptian, Umm al-Qura, Muslim World League, ISNA, Karachi, Diyanet) and a Standard/Hanafi switch for Asr, because a Cairo office and a Karachi office do not agree on the same angles.
- Working hours per person, in that person's own time zone.
- A configurable prayer window (twenty minutes by default) for wudu and the prayer itself, so the meeting does not start the minute the adhan ends.
- Friday khutbah blocked as well — thirty minutes before Dhuhr, sixty after.
- A day timeline: free windows in teal, prayer windows in amber.
- A "check a time" box: type 14:30 and see whether it collides with a prayer window.
- English and Arabic, full right-to-left, light and dark.

## The aha moment

The thing I did not expect: the hard part is not the astronomy, it is the time zones.

My first version computed prayer times as wall-clock strings — "05:12", "11:52" — and then tried to compare them with working hours. That works for one city and falls apart for two, because a string like "09:00" means a different instant in Cairo and in London, and daylight saving moves the difference twice a year in one of them and not the other.

The fix was to stop thinking in clock times at all. Every prayer, every working hour, every slot is an absolute instant in UTC, and a city's wall clock is only a *display* concern: `Intl.DateTimeFormat` with an IANA zone renders the instant the way that person sees it. Once everything was an instant, intersecting two people's free time became a two-line interval intersection, and DST stopped being a special case. The app now supports a Cairo developer and a London colleague in the same meeting, and neither has to think about the conversion.

## A tip for the community

If you are building anything time-based, keep every stored and compared value as a UTC instant, and convert to a wall clock only at the last moment, for display. The browser already ships the world's time zone database; you do not need a library to use it. And when you do need a wall clock converted back to an instant — "09:00 on the 19th in Cairo" — resolve the offset by iterating: guess the instant, read the zone's offset there, correct, repeat twice. Two passes settle it, including across a DST boundary.

The second tip is about the Amplify skill for the AWS Agent Toolkit. Installing it (`aws agent-toolkit add-skill --skill-name aws-amplify`) and letting it drive `aws amplifygen3` removed the guessing about commands, flags and regions. The skill knows the current CLI surface; I did not have to.

## What I learned, and what I would do differently

I learned that a scheduling tool is mostly a data-modelling problem wearing a UI costume. The interface only became obvious after the model was right.

What I would do differently: I started with a city list and a date picker and built outward from the form. I should have started from the timeline, because that is the thing a person actually reads, and it would have told me earlier that the interesting output is the *gaps*, not the times. I would also have added the "check a time" box on day one; it is four lines of code and it is the feature people reach for first when they are deciding whether to move a meeting.

## What it costs to run

Zero dollars a month. The app is hosted on AWS Amplify's Basic plan, which includes build minutes, storage and data transfer for a static site of this size. There is no backend, no database, no server-side function and no third-party API, so there is nothing that scales with usage and nothing that can produce a bill. If it ever outgrew the free tier, the next step would be a paid Amplify plan, not a new architecture.

## Links

- Live app: **https://main.d1waqt.amplify.app** *(replace with the deployed URL)*
- Code: **https://github.com/AlyBama/waqt**
- Demo video: *(YouTube link)*

## Accuracy note

Prayer times are astronomical approximations. For Cairo on 19 December 2026 the app gives Fajr 05:12, Sunrise 06:45, Dhuhr 11:52, Asr 14:39, Maghrib 16:58 and Isha 18:21; the Aladhan calculation service, using the same Egyptian method, gives 05:13, 06:46, 11:52, 14:40, 16:59 and 18:22 — within a minute on every prayer. That is the expected agreement for a low-precision solar model at moderate latitudes. They are a planning aid, not a substitute for a local mosque calendar: an authority may use different angles or add a safety margin. Cities where the sun never reaches the required angle are reported as unavailable rather than guessed.
