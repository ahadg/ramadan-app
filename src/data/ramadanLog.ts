// The 30 days of Ramadan in one view, joined from where each thing is kept:
// prayers from the prayer log, Quran from the reader and khatam plan, fasts,
// Taraweeh and the other deeds from the tracker.
import { useMemo } from 'react';
import { dateOfDay, ramadanKey, type RamadanState } from '@/lib/today';
import type { PrayerId } from '@/lib/prayerTimes';
import { trackKey, useTracker, type DayLog, type ManualDeed } from '@/store/tracker';
import { useDevotion } from './DevotionContext';
import { usePrayers } from './PrayerContext';
import { useGiving } from '@/store/giving';
import { deedsFor, type DeedId } from './ramadan';

export type RamadanDay = {
  day: number;
  /** YYYY-MM-DD */
  date: string;
  prayers: PrayerId[];
  deeds: Partial<Record<DeedId, boolean>>;
  log?: DayLog;
  /** 0–1 share of the day's deeds. */
  share: number;
};

const MANUAL: ManualDeed[] = ['quran', 'dhikr', 'dua', 'sadaqah', 'qiyam'];
export const isManual = (id: DeedId): id is ManualDeed => (MANUAL as string[]).includes(id);

export function useRamadanDays(r: RamadanState): RamadanDay[] {
  const { history } = usePrayers();
  const d = useDevotion();
  const days = useTracker((s) => s.days);
  const key = ramadanKey(r);
  const gifts = useGiving((s) => s.years[key]?.gifts);
  const start = r.start.getTime();
  return useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const day = i + 1;
        const date = dateOfDay(r, day);
        const log = days[trackKey(key, day)];
        const prayers = history[date] ?? [];
        const deeds: RamadanDay['deeds'] = {
          ...log?.deeds,
          fast: !!log?.fast?.kept,
          taraweeh: !!log?.taraweeh,
          prayers: prayers.length >= 5,
          quran: !!log?.deeds.quran || (d.plan?.log?.[date] ?? 0) > 0,
          sadaqah: !!log?.deeds.sadaqah || !!gifts?.some((g) => g.day === date),
          dhikr: !!log?.deeds.dhikr || !!d.tasbihDays?.includes(date) || !!d.azkarDays?.includes(date),
        };
        const list = deedsFor(day);
        return { day, date, prayers, deeds, log, share: list.filter((x) => deeds[x.id]).length / list.length };
      }),
    [key, start, history, days, gifts, d.plan, d.tasbihDays, d.azkarDays], // eslint-disable-line react-hooks/exhaustive-deps
  );
}

/** Fasts kept in a row, up to today (or yesterday if today isn't marked yet). Excused days pause it, they don't break it. */
export function fastStreak(days: RamadanDay[], today: number) {
  let n = 0;
  for (let i = today; i >= 1; i--) {
    const f = days[i - 1]?.log?.fast;
    if (f?.kept) n++;
    else if (f && f.reason && f.reason !== 'other') continue;
    else if (i === today && !f) continue;
    else break;
  }
  return n;
}

/** Days in a row with at least half the deeds done. */
export function journeyStreak(days: RamadanDay[], today: number) {
  let n = 0;
  for (let i = (days[today - 1]?.share ?? 0) >= 0.5 ? today : today - 1; i >= 1 && days[i - 1].share >= 0.5; i--) n++;
  return n;
}

/** Ticks or unticks a deed wherever it is kept. What the app saw you do (pages read, beads counted) stays ticked. */
export function useDeedToggle(r: RamadanState) {
  const { setOn } = usePrayers();
  const { patch, toggleDeed, days } = useTracker();
  const key = ramadanKey(r);
  return (d: RamadanDay, id: DeedId) => {
    if (id === 'fast') return patch(key, d.day, { fast: d.deeds.fast ? undefined : { kept: true } });
    if (id === 'taraweeh') {
      const last = Object.values(days).findLast((x) => x.taraweeh)?.taraweeh;
      return patch(key, d.day, { taraweeh: d.deeds.taraweeh ? undefined : (last ?? { rakahs: 8, place: 'masjid' }) });
    }
    if (id === 'prayers') return setOn(d.date, d.deeds.prayers ? [] : ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
    toggleDeed(key, d.day, id);
  };
}
