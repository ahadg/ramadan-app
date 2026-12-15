// The 30-day Ramadan journey: which deeds were done on which day, plus a short
// reflection note. Keyed by Ramadan year and day, so each Ramadan keeps its own log.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { deedsFor, type DeedId } from '@/data/ramadan';
import type { PrayerId } from '@/lib/prayerTimes';

export type DayLog = { deeds: Partial<Record<DeedId, boolean>>; prayers: Partial<Record<PrayerId, boolean>>; note?: string };

type Tracker = {
  days: Record<string, DayLog>;
  toggleDeed: (year: number, day: number, id: DeedId) => void;
  togglePrayer: (year: number, day: number, id: PrayerId) => void;
  setNote: (year: number, day: number, note: string) => void;
};

export const trackKey = (year: number, day: number) => `${year}-${day}`;
const empty = (): DayLog => ({ deeds: {}, prayers: {} });

export const useTracker = create<Tracker>()(
  persist(
    (set) => ({
      days: {},
      toggleDeed: (year, day, id) =>
        set((s) => {
          const k = trackKey(year, day);
          const d = s.days[k] ?? empty();
          const on = !d.deeds[id];
          if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          return { days: { ...s.days, [k]: { ...d, deeds: { ...d.deeds, [id]: on } } } };
        }),
      togglePrayer: (year, day, id) =>
        set((s) => {
          const k = trackKey(year, day);
          const d = s.days[k] ?? empty();
          const prayers = { ...d.prayers, [id]: !d.prayers[id] };
          const all = (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as PrayerId[]).every((p) => prayers[p]);
          if (prayers[id]) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return { days: { ...s.days, [k]: { ...d, prayers, deeds: { ...d.deeds, prayers: all } } } };
        }),
      setNote: (year, day, note) =>
        set((s) => {
          const k = trackKey(year, day);
          return { days: { ...s.days, [k]: { ...(s.days[k] ?? empty()), note } } };
        }),
    }),
    { name: 'noor.tracker.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** 0–1 share of the day's deeds done. */
export function dayScore(log: DayLog | undefined, day: number) {
  const list = deedsFor(day);
  if (!log) return 0;
  return list.filter((d) => log.deeds[d.id]).length / list.length;
}

/** Days in a row (ending today or yesterday) with at least half the deeds done. */
export function journeyStreak(days: Record<string, DayLog>, year: number, today: number) {
  let n = 0;
  let d = dayScore(days[trackKey(year, today)], today) >= 0.5 ? today : today - 1;
  for (; d >= 1 && dayScore(days[trackKey(year, d)], d) >= 0.5; d--) n++;
  return n;
}
