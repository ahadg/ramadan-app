// One hook for "where are we now": the clock, today's prayer times for the
// chosen place, the Ramadan day (or the countdown to Ramadan), tonight's night
// number, and the next fasting moment (suhoor ends / iftar).
import { useEffect, useMemo, useState } from 'react';
import { fromHijri, toHijri, type HijriDate } from '@/lib/hijri';
import { PRAYER_META, timesFor, type DayTimes, type PrayerId } from '@/lib/prayerTimes';
import { usePlace, useSettings } from '@/store/settings';

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function hijriWithOffset(date: Date, offset: number): HijriDate {
  return toHijri(addDays(date, offset));
}

export type RamadanState = {
  hijri: HijriDate;
  inRamadan: boolean;
  /** 1–30 during Ramadan (or the preview day). */
  day: number;
  /** The coming night (night N falls before day N). During the night itself, the current one. */
  tonight: number;
  /** Ramadan year (AH) shown or coming. */
  year: number;
  start: Date;
  daysUntil: number;
  preview: boolean;
};

export type FastMoment = { kind: 'suhoor' | 'iftar'; at: Date; label: string };

export type Today = {
  now: Date;
  times: DayTimes;
  tomorrow: DayTimes;
  ramadan: RamadanState;
  next: { id: PrayerId; name: string; at: Date };
  current?: PrayerId;
  fast: FastMoment;
  /** 0–1 of the fast completed (Fajr→Maghrib), outside the fast 0 or 1. */
  fastProgress: number;
  placeName: string;
};

export function useToday(tick = 1000): Today {
  const now = useNow(tick);
  const place = usePlace();
  const { method, madhab, hijriOffset, previewDay } = useSettings();
  const dayKey = now.toDateString();

  const { times, tomorrow } = useMemo(() => {
    const cfg = { lat: place.lat, lng: place.lng, method, madhab };
    const d = dayStart(now);
    return { times: timesFor(d, cfg), tomorrow: timesFor(addDays(d, 1), cfg) };
  }, [dayKey, place.lat, place.lng, method, madhab]); // eslint-disable-line react-hooks/exhaustive-deps

  const ramadan = useMemo<RamadanState>(() => {
    const h = hijriWithOffset(now, hijriOffset);
    const beforeFajr = now < times.fajr;
    if (h.month === 9 || previewDay) {
      const day = previewDay ?? h.day;
      const year = h.month === 9 ? h.year : h.month > 9 ? h.year + 1 : h.year;
      return { hijri: h, inRamadan: true, day, tonight: beforeFajr ? day : day + 1, year, start: addDays(dayStart(now), -(day - 1)), daysUntil: 0, preview: !!previewDay && h.month !== 9 };
    }
    const year = h.month > 9 ? h.year + 1 : h.year;
    const start = addDays(fromHijri({ year, month: 9, day: 1 }), -hijriOffset);
    const daysUntil = Math.round((start.getTime() - dayStart(now).getTime()) / 86400000);
    return { hijri: h, inRamadan: false, day: 0, tonight: 0, year, start, daysUntil, preview: false };
  }, [dayKey, hijriOffset, previewDay, now < times.fajr]); // eslint-disable-line react-hooks/exhaustive-deps

  let next = PRAYER_META.map((p) => ({ id: p.id, name: p.name, at: times[p.id] })).find((p) => p.at > now);
  if (!next) next = { id: 'fajr', name: 'Fajr', at: tomorrow.fajr };
  let current: PrayerId | undefined;
  for (const p of PRAYER_META) if (times[p.id] <= now) current = p.id;
  if (current === 'fajr' && now >= times.sunrise) current = undefined;
  if (now < times.fajr) current = 'isha';

  // Suhoor runs until Fajr, iftar is at Maghrib.
  const fast: FastMoment =
    now < times.fajr
      ? { kind: 'suhoor', at: times.fajr, label: 'Suhoor ends' }
      : now < times.maghrib
        ? { kind: 'iftar', at: times.maghrib, label: 'Iftar' }
        : { kind: 'suhoor', at: tomorrow.fajr, label: 'Suhoor ends' };
  const span = times.maghrib.getTime() - times.fajr.getTime();
  const fastProgress = now < times.fajr ? 0 : now >= times.maghrib ? 1 : (now.getTime() - times.fajr.getTime()) / span;

  return { now, times, tomorrow, ramadan, next, current, fast, fastProgress, placeName: place.name };
}

export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
