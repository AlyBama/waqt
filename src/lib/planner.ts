import { DayPrayers, MethodId, PrayerName, PRAYER_ORDER, prayerTimes } from './astro';
import { City } from './cities';

export type Interval = { start: number; end: number };

export type Person = {
  id: string;
  name: string;
  cityId: string;
  workStart: string; // HH:MM in that person's own time zone
  workEnd: string;
  method: MethodId;
  asrShadow: 1 | 2;
};

export type PersonDay = {
  person: Person;
  city: City;
  prayers: DayPrayers;
  work: Interval;
  blocked: Interval[];
  free: Interval[];
};

const MIN = 60000;

/** Offset of a time zone at a given instant, in minutes east of UTC. */
export function tzOffsetMinutes(ms: number, tz: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? '0');
  const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  return (asUTC - ms) / MIN;
}

/** The UTC instant of a wall-clock time on a given local date. */
export function zonedToUtc(date: string, time: string, tz: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  let guess = Date.UTC(y, m - 1, d, hh, mm, 0);
  for (let i = 0; i < 3; i += 1) {
    const offset = tzOffsetMinutes(guess, tz);
    const next = Date.UTC(y, m - 1, d, hh, mm, 0) - offset * MIN;
    if (next === guess) break;
    guess = next;
  }
  return guess;
}

export function formatTime(ms: number, tz: string, lang: 'en' | 'ar'): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(ms));
}

export function formatTime24(ms: number, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ms));
}

export function dayLabel(date: string, tz: string, lang: 'en' | 'ar'): string {
  const [y, m, d] = date.split('-').map(Number);
  const noon = Date.UTC(y, m - 1, d, 12, 0, 0);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    timeZone: tz,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(noon));
}

function subtract(work: Interval, blocks: Interval[]): Interval[] {
  let free: Interval[] = [work];
  for (const block of blocks) {
    const next: Interval[] = [];
    for (const piece of free) {
      if (block.end <= piece.start || block.start >= piece.end) {
        next.push(piece);
        continue;
      }
      if (block.start > piece.start) next.push({ start: piece.start, end: Math.min(block.start, piece.end) });
      if (block.end < piece.end) next.push({ start: Math.max(block.end, piece.start), end: piece.end });
    }
    free = next;
  }
  return free.filter((i) => i.end - i.start >= 5 * MIN);
}

export type PlanOptions = {
  date: string;
  lengthMin: number;
  bufferMin: number;
  people: Person[];
  cityById: Map<string, City>;
};

export function planDay({ date, lengthMin, bufferMin, people, cityById }: PlanOptions): PersonDay[] {
  return people.map((person) => {
    const city = cityById.get(person.cityId)!;
    const prayers = prayerTimes({
      date,
      lat: city.lat,
      lon: city.lon,
      method: person.method,
      asrShadow: person.asrShadow,
    });
    const work = {
      start: zonedToUtc(date, person.workStart, city.tz),
      end: zonedToUtc(date, person.workEnd, city.tz),
    };
    const blocked = PRAYER_ORDER.filter((p) => p !== 'sunrise').map((p: PrayerName) => {
      const start = prayers.times[p];
      return { start, end: start + bufferMin * MIN };
    });
    // The Friday khutbah window: 30 minutes before Dhuhr to 60 minutes after,
    // applied to the city's Friday only.
    const weekday = new Intl.DateTimeFormat('en-US', { timeZone: city.tz, weekday: 'short' }).format(
      new Date(prayers.times.dhuhr ?? work.start),
    );
    if (weekday === 'Fri' && prayers.times.dhuhr) {
      blocked.push({ start: prayers.times.dhuhr - 30 * MIN, end: prayers.times.dhuhr + 60 * MIN });
    }
    const merged = mergeIntervals(blocked);
    return {
      person,
      city,
      prayers,
      work,
      blocked: merged,
      free: subtract(work, merged),
    };
  });
}

export function mergeIntervals(list: Interval[]): Interval[] {
  const sorted = [...list].sort((a, b) => a.start - b.start);
  const out: Interval[] = [];
  for (const item of sorted) {
    const last = out[out.length - 1];
    if (last && item.start <= last.end) last.end = Math.max(last.end, item.end);
    else out.push({ ...item });
  }
  return out;
}

export function intersect(a: Interval[], b: Interval[]): Interval[] {
  const out: Interval[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const start = Math.max(a[i].start, b[j].start);
    const end = Math.min(a[i].end, b[j].end);
    if (end - start > 0) out.push({ start, end });
    if (a[i].end < b[j].end) i += 1;
    else j += 1;
  }
  return out;
}

export type Slot = { start: number; end: number; gapBefore: number };

/** Candidate meeting slots that fit inside the shared free time. */
export function findSlots(shared: Interval[], lengthMin: number, stepMin = 15, perWindow = 2): Slot[] {
  const length = lengthMin * MIN;
  const slots: Slot[] = [];
  for (const window of shared) {
    let placed = 0;
    for (let start = window.start; start + length <= window.end && placed < perWindow; start += stepMin * MIN) {
      slots.push({ start, end: start + length, gapBefore: start - window.start });
      placed += 1;
    }
  }
  return slots;
}

export function minutesUntil(target: number, now: number): number {
  return Math.round((target - now) / MIN);
}

export function nextPrayer(day: PersonDay, now: number): { name: PrayerName; at: number } | null {
  const upcoming = PRAYER_ORDER.map((name) => ({ name, at: day.prayers.times[name] })).filter(
    (p) => p.at && p.at > now,
  );
  return upcoming[0] ?? null;
}

export function hhmmToMinutes(value: string): number {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
}
