import { useEffect, useMemo, useRef, useState } from 'react';
import { CITIES, CITY_BY_ID, cityLabel } from './lib/cities';
import { METHODS, MethodId, PRAYER_ORDER } from './lib/astro';
import {
  Person,
  formatTime,
  formatTime24,
  dayLabel,
  findSlots,
  intersect,
  minutesUntil,
  nextPrayer,
  planDay,
  zonedToUtc,
} from './lib/planner';
import { Setup, encodeSetup, readHash } from './lib/share';
import { buildIcs, downloadIcs } from './lib/ics';
import { Lang, t } from './lib/i18n';

const todayIn = (tz: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

const uid = () => Math.random().toString(36).slice(2, 10);

const DEFAULT: Setup = {
  date: todayIn('Africa/Cairo'),
  lengthMin: 30,
  bufferMin: 20,
  people: [
    { id: uid(), name: 'Ali', cityId: 'cairo', workStart: '09:00', workEnd: '17:00', method: 'EGYPT', asrShadow: 1 },
  ],
};

export default function App() {
  const [setup, setSetup] = useState<Setup>(() => readHash() ?? DEFAULT);
  const [lang, setLang] = useState<Lang>('en');
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [check, setCheck] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('waqt.lang', lang);
  }, [lang]);

  const update = (patch: Partial<Setup>) => setSetup((s) => ({ ...s, ...patch }));
  const updatePerson = (id: string, patch: Partial<Person>) =>
    setSetup((s) => ({ ...s, people: s.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  const days = useMemo(
    () => planDay({ ...setup, people: setup.people, cityById: CITY_BY_ID }),
    [setup],
  );
  const shared = useMemo(() => days.reduce((acc, d) => intersect(acc, d.free), days[0]?.free ?? []), [days]);
  const slots = useMemo(() => findSlots(shared, setup.lengthMin), [shared, setup.lengthMin]);
  const primary = days[0];
  const primaryTz = primary?.city.tz ?? 'UTC';
  const upcoming = primary ? nextPrayer(primary, now) : null;

  const planHash = useMemo(() => `#plan=${encodeSetup(setup)}`, [setup]);
  const shareUrl = useMemo(() => `${window.location.origin}${window.location.pathname}${planHash}`, [planHash]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      window.prompt('Copy', shareUrl);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const checkResult = useMemo(() => {
    if (!/^\d{1,2}:\d{2}$/.test(check) || !primary) return null;
    const at = zonedToUtc(setup.date, check, primaryTz);
    const hit = primary.blocked.find((b) => at >= b.start && at < b.end);
    return hit ? { ok: false, until: hit.end } : { ok: true, until: 0 };
  }, [check, primary, setup.date, primaryTz]);

  const dayStart = primary ? zonedToUtc(setup.date, '00:00', primaryTz) : 0;
  const dayEnd = dayStart + 24 * 3600000;
  const pos = (ms: number) => `${((ms - dayStart) / (dayEnd - dayStart)) * 100}%`;

  return (
    <div className="app" ref={rootRef}>
      <header className="top">
        <div className="brand">
          <span className="mark" aria-hidden>◗</span>
          <div>
            <h1>{t('appName', lang)}</h1>
            <p>{t('tagline', lang)}</p>
          </div>
        </div>
        <button className="ghost" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>
          {lang === 'en' ? 'العربية' : 'English'}
        </button>
      </header>

      <section className="panel controls">
        <div className="field">
          <label htmlFor="date">{t('date', lang)}</label>
          <input id="date" type="date" value={setup.date} onChange={(e) => update({ date: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="len">{t('length', lang)}</label>
          <select id="len" value={setup.lengthMin} onChange={(e) => update({ lengthMin: Number(e.target.value) })}>
            {[15, 30, 45, 60, 90].map((m) => (
              <option key={m} value={m}>
                {m} {t('minutes', lang)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="buf">{t('buffer', lang)}</label>
          <select id="buf" value={setup.bufferMin} onChange={(e) => update({ bufferMin: Number(e.target.value) })}>
            {[10, 15, 20, 30, 45].map((m) => (
              <option key={m} value={m}>
                {m} {t('minutes', lang)}
              </option>
            ))}
          </select>
        </div>
        <div className="field grow">
          <label>{t('people', lang)}</label>
          <div className="peopleRow">
            {setup.people.map((p) => (
              <span className="chip" key={p.id}>
                {p.name || '—'} · {CITY_BY_ID.get(p.cityId)?.name[lang] ?? ''}
                {setup.people.length > 1 && (
                  <button
                    aria-label={t('remove', lang)}
                    onClick={() => update({ people: setup.people.filter((x) => x.id !== p.id) })}
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
            {setup.people.length < 5 && (
              <button
                className="ghost small"
                onClick={() =>
                  update({
                    people: [
                      ...setup.people,
                      {
                        id: uid(),
                        name: `Person ${setup.people.length + 1}`,
                        cityId: 'london',
                        workStart: '09:00',
                        workEnd: '17:00',
                        method: 'MWL',
                        asrShadow: 1,
                      },
                    ],
                  })
                }
              >
                + {t('addPerson', lang)}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="people">
        {days.map((d, idx) => (
          <article className="panel person" key={d.person.id}>
            <div className="personHead">
              <input
                className="nameInput"
                value={d.person.name}
                aria-label={t('name', lang)}
                onChange={(e) => updatePerson(d.person.id, { name: e.target.value })}
              />
              <span className="tz">{d.city.tz.replace('_', ' ')}</span>
            </div>
            <div className="field">
              <label htmlFor={`city-${d.person.id}`}>{t('city', lang)}</label>
              <select
                id={`city-${d.person.id}`}
                value={d.person.cityId}
                onChange={(e) => {
                  const city = CITY_BY_ID.get(e.target.value)!;
                  const method: MethodId =
                    city.country.en === 'Egypt'
                      ? 'EGYPT'
                      : city.country.en === 'Saudi Arabia'
                      ? 'UMMALQURA'
                      : ['Pakistan', 'India', 'Bangladesh'].includes(city.country.en)
                      ? 'KARACHI'
                      : ['United States', 'Canada'].includes(city.country.en)
                      ? 'ISNA'
                      : d.person.method;
                  updatePerson(d.person.id, { cityId: city.id, method });
                }}
              >
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {cityLabel(c, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor={`ws-${d.person.id}`}>{t('workHours', lang)}</label>
                <div className="timeRow">
                  <input
                    id={`ws-${d.person.id}`}
                    type="time"
                    value={d.person.workStart}
                    onChange={(e) => updatePerson(d.person.id, { workStart: e.target.value })}
                  />
                  <span>–</span>
                  <input
                    type="time"
                    value={d.person.workEnd}
                    onChange={(e) => updatePerson(d.person.id, { workEnd: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor={`m-${d.person.id}`}>{t('method', lang)}</label>
                <select
                  id={`m-${d.person.id}`}
                  value={d.person.method}
                  onChange={(e) => updatePerson(d.person.id, { method: e.target.value as MethodId })}
                >
                  {Object.values(METHODS).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor={`a-${d.person.id}`}>{t('asrShadowLabel', lang)}</label>
                <select
                  id={`a-${d.person.id}`}
                  value={d.person.asrShadow}
                  onChange={(e) => updatePerson(d.person.id, { asrShadow: Number(e.target.value) as 1 | 2 })}
                >
                  <option value={1}>{t('standard', lang)}</option>
                  <option value={2}>{t('hanafi', lang)}</option>
                </select>
              </div>
            </div>
            <ul className="prayers">
              {PRAYER_ORDER.map((p) => (
                <li key={p} className={p === 'sunrise' ? 'muted' : ''}>
                  <span>{t(p, lang)}</span>
                  <b>{formatTime(d.prayers.times[p], d.city.tz, lang)}</b>
                </li>
              ))}
            </ul>
            {idx === 0 && upcoming && (
              <p className="next">
                {t('next', lang)}: <b>{t(upcoming.name, lang)}</b> · {t('in', lang)}{' '}
                {Math.floor(minutesUntil(upcoming.at, now) / 60)}
                {t('hoursShort', lang)} {minutesUntil(upcoming.at, now) % 60}
                {t('minutesShort', lang)}
              </p>
            )}
          </article>
        ))}
      </section>

      <section className="panel results">
        <div className="resultsHead">
          <h2>{t('suggested', lang)}</h2>
          <span className="subtle">
            {dayLabel(setup.date, primaryTz, lang)} · {t('yourTime', lang)} {primary?.city.name[lang]}
          </span>
        </div>

        {slots.length === 0 ? (
          <p className="empty">{t('noWindows', lang)}</p>
        ) : (
          <ul className="slots">
            {slots.slice(0, 8).map((s) => (
              <li key={s.start} className="slot">
                <div className="slotTime">
                  {formatTime(s.start, primaryTz, lang)} – {formatTime(s.end, primaryTz, lang)}
                </div>
                <div className="slotPeople">
                  {days.map((d) => (
                    <span key={d.person.id}>
                      {d.person.name}: {formatTime(s.start, d.city.tz, lang)}
                    </span>
                  ))}
                </div>
                <div className="slotActions">
                  <button
                    className="ghost small"
                    onClick={() => {
                      const description = days
                        .map((d) => `${d.person.name} (${d.city.name.en}): ${formatTime24(s.start, d.city.tz)}–${formatTime24(s.end, d.city.tz)}`)
                        .join('\n');
                      downloadIcs(
                        `waqt-${setup.date}-${formatTime24(s.start, primaryTz).replace(':', '')}.ics`,
                        buildIcs({
                          start: s.start,
                          end: s.end,
                          title: 'Meeting (prayer-safe)',
                          description,
                          uid: `${s.start}@waqt`,
                        }),
                      );
                    }}
                  >
                    {t('addToCalendar', lang)}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="timeline" aria-label={t('dayTimeline', lang)}>
          <div className="track">
            {primary &&
              PRAYER_ORDER.filter((p) => p !== 'sunrise').map((p) => (
                <span
                  key={p}
                  className="prayerBlock"
                  style={{
                    insetInlineStart: pos(primary.prayers.times[p]),
                    width: `${((setup.bufferMin * 60000) / (dayEnd - dayStart)) * 100}%`,
                  }}
                  title={`${t(p, lang)} ${formatTime(primary.prayers.times[p], primaryTz, lang)}`}
                />
              ))}
            {shared.map((w) => (
              <span
                key={w.start}
                className="freeBlock"
                style={{ insetInlineStart: pos(w.start), width: `${((w.end - w.start) / (dayEnd - dayStart)) * 100}%` }}
              />
            ))}
          </div>
          <div className="legend">
            <span><i className="dot free" /> {t('free', lang)}</span>
            <span><i className="dot busy" /> {t('busy', lang)}</span>
            <span className="subtle">00:00 — 24:00</span>
          </div>
        </div>

        <div className="checkRow">
          <label htmlFor="check">{t('checkTime', lang)}</label>
          <input
            id="check"
            placeholder={t('checkPlaceholder', lang)}
            value={check}
            onChange={(e) => setCheck(e.target.value)}
            inputMode="numeric"
          />
          {checkResult && (
            <span className={checkResult.ok ? 'ok' : 'bad'}>
              {checkResult.ok ? t('noConflict', lang) : `${t('conflict', lang)} (${formatTime(checkResult.until, primaryTz, lang)})`}
            </span>
          )}
        </div>

        <div className="shareRow">
          <button className="primary" onClick={copyLink}>
            {copied ? t('copied', lang) : t('shareLink', lang)}
          </button>
          <code className="url" title={shareUrl}>{shareUrl}</code>
        </div>
      </section>

      <footer>
        <p>{t('privacy', lang)}</p>
        <p className="subtle">{t('cost', lang)} · {t('friday', lang)}</p>
      </footer>
    </div>
  );
}
