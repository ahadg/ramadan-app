// What you did on each day of Ramadan, kept per Ramadan and day. Prayers, Quran
// and dhikr are not stored here: they come from their own logs (see
// data/ramadanLog.ts), so ticking one anywhere shows everywhere.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Deeds ticked by hand. */
export type ManualDeed = 'quran' | 'dhikr' | 'dua' | 'sadaqah' | 'qiyam';

/** Why a fast was missed. The day is added to the fasts to make up; for anything more, people should ask a scholar. */
export type MissReason = 'travel' | 'illness' | 'period' | 'pregnancy' | 'other';
export type Fast = { kept: boolean; reason?: MissReason };

export type Taraweeh = { rakahs: number; place: 'masjid' | 'home' };

export type DayLog = { deeds: Partial<Record<ManualDeed, boolean>>; fast?: Fast; /** Taraweeh on the night before this day's fast */ taraweeh?: Taraweeh; note?: string };

type Tracker = {
  /** `${ramadanKey}-${day}` → log */
  days: Record<string, DayLog>;
  patch: (ramadan: string, day: number, p: Partial<Omit<DayLog, 'deeds'>>) => void;
  toggleDeed: (ramadan: string, day: number, id: ManualDeed) => void;
};

export const trackKey = (ramadan: string, day: number) => `${ramadan}-${day}`;
const empty = (): DayLog => ({ deeds: {} });

export const useTracker = create<Tracker>()(
  persist(
    (set) => ({
      days: {},
      patch: (r, day, p) =>
        set((s) => {
          const k = trackKey(r, day);
          if (p.fast?.kept || p.taraweeh) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return { days: { ...s.days, [k]: { ...(s.days[k] ?? empty()), ...p } } };
        }),
      toggleDeed: (r, day, id) =>
        set((s) => {
          const k = trackKey(r, day);
          const d = s.days[k] ?? empty();
          const on = !d.deeds[id];
          if (on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          return { days: { ...s.days, [k]: { ...d, deeds: { ...d.deeds, [id]: on } } } };
        }),
    }),
    {
      name: 'noor.tracker.v1',
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // v1 kept every deed as a tick in one list.
      migrate: (old) => {
        const days: Record<string, DayLog> = {};
        type V1 = { deeds?: Record<string, boolean>; note?: string };
        for (const [k, d] of Object.entries((old as { days?: Record<string, V1> })?.days ?? {})) {
          const { quran, dhikr, dua, sadaqah, qiyam, fast, taraweeh } = d.deeds ?? {};
          days[k] = { deeds: { quran, dhikr, dua, sadaqah, qiyam }, ...(fast ? { fast: { kept: true } } : {}), ...(taraweeh ? { taraweeh: { rakahs: 8, place: 'masjid' as const } } : {}), note: d.note };
        }
        return { days } as Tracker;
      },
      partialize: ({ days }) => ({ days }),
    },
  ),
);
