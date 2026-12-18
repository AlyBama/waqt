// Prayer time computation, done entirely on the device.
// Solar position follows the standard low-precision NOAA/Meeus series, which is
// accurate to well under a minute for prayer purposes.

export type MethodId = 'MWL' | 'EGYPT' | 'ISNA' | 'UMMALQURA' | 'KARACHI' | 'TURKEY';
export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type Method = {
  id: MethodId;
  label: { en: string; ar: string };
  fajr: number; // degrees below the horizon
  isha: number; // degrees below the horizon
  ishaInterval?: number; // minutes after maghrib, used instead of the angle
};

export const METHODS: Record<MethodId, Method> = {
  MWL: { id: 'MWL', label: { en: 'Muslim World League', ar: 'رابطة العالم الإسلامي' }, fajr: 18, isha: 17 },
  EGYPT: { id: 'EGYPT', label: { en: 'Egyptian General Authority', ar: 'الهيئة المصرية العامة للمساحة' }, fajr: 19.5, isha: 17.5 },
  ISNA: { id: 'ISNA', label: { en: 'ISNA (North America)', ar: 'الجمعية الإسلامية لأمريكا الشمالية' }, fajr: 15, isha: 15 },
  UMMALQURA: { id: 'UMMALQURA', label: { en: 'Umm al-Qura, Makkah', ar: 'أم القرى، مكة' }, fajr: 18.5, isha: 0, ishaInterval: 90 },
  KARACHI: { id: 'KARACHI', label: { en: 'University of Islamic Sciences, Karachi', ar: 'جامعة العلوم الإسلامية، كراتشي' }, fajr: 18, isha: 18 },
  TURKEY: { id: 'TURKEY', label: { en: 'Diyanet, Türkiye', ar: 'رئاسة الشؤون الدينية، تركيا' }, fajr: 18, isha: 17 },
};

const RAD = Math.PI / 180;
const DAY_MS = 86400000;

export const PRAYER_ORDER: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Julian day number for a civil date at 0h UT. */
function julianDay(y: number, m: number, d: number): number {
  let year = y;
  let month = m;
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + d + b - 1524.5;
}

/** Sun declination (degrees) and equation of time (hours) for a Julian day. */
function sunPosition(jd: number): { decl: number; eqt: number } {
  const d = jd - 2451545.0;
  const g = (357.529 + 0.98560028 * d) % 360;
  const q = (280.459 + 0.98564736 * d) % 360;
  const L = (q + 1.915 * Math.sin(g * RAD) + 0.02 * Math.sin(2 * g * RAD)) % 360;
  const e = 23.439 - 0.00000036 * d;
  const ra = Math.atan2(Math.cos(e * RAD) * Math.sin(L * RAD), Math.cos(L * RAD)) / RAD / 15;
  const decl = Math.asin(Math.sin(e * RAD) * Math.sin(L * RAD)) / RAD;
  let eqt = q / 15 - ((ra + 24) % 24);
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;
  return { decl, eqt };
}

/** Hour angle (degrees) at which the sun sits `altitude` degrees above the horizon. */
function hourAngle(altitude: number, lat: number, decl: number): number | null {
  const cosH =
    (Math.sin(altitude * RAD) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) /
    (Math.cos(lat * RAD) * Math.cos(decl * RAD));
  if (cosH > 1 || cosH < -1) return null;
  return Math.acos(cosH) / RAD;
}

export type DayPrayers = {
  times: Record<PrayerName, number>; // UTC milliseconds
  /** Prayers whose time could not be computed (very high latitudes). */
  missing: PrayerName[];
};

export type PrayerOptions = {
  date: string; // YYYY-MM-DD, the local calendar date at that place
  lat: number;
  lon: number;
  method: MethodId;
  asrShadow?: 1 | 2; // 1 = Shafi'i/standard, 2 = Hanafi
};

export function prayerTimes({ date, lat, lon, method, asrShadow = 1 }: PrayerOptions): DayPrayers {
  const [y, m, d] = date.split('-').map(Number);
  const jd = julianDay(y, m, d);
  const { decl, eqt } = sunPosition(jd);
  const noonUT = 12 - lon / 15 - eqt; // solar noon in UTC hours
  const base = Date.UTC(y, m - 1, d, 0, 0, 0);
  const at = (hours: number) => Math.round(base + hours * 3600000);

  const cfg = METHODS[method];
  const missing: PrayerName[] = [];
  const times: Partial<Record<PrayerName, number>> = {};

  const rise = hourAngle(-0.833, lat, decl);
  const fajrH = hourAngle(-cfg.fajr, lat, decl);
  const ishaH = cfg.ishaInterval ? null : hourAngle(-cfg.isha, lat, decl);

  // Asr: the sun's altitude when an object's shadow equals its length (factor 1)
  // or twice its length (factor 2, Hanafi).
  const asrAlt = Math.atan(1 / (asrShadow + Math.tan(Math.abs(lat - decl) * RAD))) / RAD;
  const asrH = hourAngle(asrAlt, lat, decl);

  const set = (name: PrayerName, hours: number | null) => {
    if (hours === null || !Number.isFinite(hours)) {
      missing.push(name);
      return;
    }
    times[name] = at(hours);
  };

  set('dhuhr', noonUT + 65 / 3600); // a minute past solar noon, as is customary
  set('fajr', fajrH === null ? null : noonUT - fajrH / 15);
  set('sunrise', rise === null ? null : noonUT - rise / 15);
  set('asr', asrH === null ? null : noonUT + asrH / 15);
  set('maghrib', rise === null ? null : noonUT + rise / 15);
  if (cfg.ishaInterval) {
    set('isha', times.maghrib === undefined ? null : (times.maghrib - base) / 3600000 + cfg.ishaInterval / 60);
  } else {
    set('isha', ishaH === null ? null : noonUT + ishaH / 15);
  }

  return { times: times as Record<PrayerName, number>, missing };
}

export function defaultMethodForCountry(countryEn: string): MethodId {
  const c = countryEn.toLowerCase();
  if (c === 'egypt') return 'EGYPT';
  if (c === 'saudi arabia') return 'UMMALQURA';
  if (['pakistan', 'india', 'bangladesh', 'sri lanka', 'afghanistan'].includes(c)) return 'KARACHI';
  if (c === 'türkiye' || c === 'turkey') return 'TURKEY';
  if (['united states', 'canada'].includes(c)) return 'ISNA';
  return 'MWL';
}

export { DAY_MS };
