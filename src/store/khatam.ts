// Personal Ramadan khatam: finish the Quran 1–3 times this Ramadan. The daily
// target adapts to what is left, so a missed day spreads over the remaining days.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { JUZ, TOTAL_PAGES } from '@/data/quran';
import { dateKey } from '@/lib/today';

type Khatam = {
  goal: number;
  /** Pages read in total this Ramadan (can pass 604 for a second khatam). */
  pagesRead: number;
  log: Record<string, number>;
  at?: { surah: number; ayah: number };
  setGoal: (n: number) => void;
  addPages: (n: number) => void;
  /** Set progress to the end of `page` in the current round (from the reader). */
  readTo: (page: number, at: { surah: number; ayah: number }) => void;
  reset: () => void;
};

export const useKhatam = create<Khatam>()(
  persist(
    (set) => ({
      goal: 1,
      pagesRead: 0,
      log: {},
      setGoal: (goal) => set({ goal }),
      addPages: (n) =>
        set((s) => {
          const k = dateKey();
          const pagesRead = Math.max(0, Math.min(TOTAL_PAGES * s.goal, s.pagesRead + n));
          return { pagesRead, log: { ...s.log, [k]: Math.max(0, (s.log[k] ?? 0) + (pagesRead - s.pagesRead)) } };
        }),
      readTo: (page, at) =>
        set((s) => {
          const round = Math.floor(s.pagesRead / TOTAL_PAGES);
          const pagesRead = round * TOTAL_PAGES + page;
          const k = dateKey();
          const delta = Math.max(0, pagesRead - s.pagesRead);
          return { pagesRead: Math.max(s.pagesRead, pagesRead), at, log: { ...s.log, [k]: (s.log[k] ?? 0) + delta } };
        }),
      reset: () => set({ pagesRead: 0, log: {}, at: undefined }),
    }),
    { name: 'noor.khatam.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const juzOfPage = (page: number) => [...JUZ].reverse().find((j) => j.page <= page)?.n ?? 1;

export function khatamStatus(k: { goal: number; pagesRead: number; log: Record<string, number> }, ramadanDay: number) {
  const total = TOTAL_PAGES * k.goal;
  const readToday = k.log[dateKey()] ?? 0;
  const daysLeft = Math.max(1, 30 - Math.max(1, ramadanDay) + 1);
  const leftBeforeToday = Math.max(0, total - (k.pagesRead - readToday));
  const target = Math.ceil(leftBeforeToday / daysLeft);
  const page = (k.pagesRead % TOTAL_PAGES) + 1;
  return {
    total,
    readToday,
    target,
    leftToday: Math.max(0, target - readToday),
    progress: k.pagesRead / total,
    round: Math.min(k.goal, Math.floor(k.pagesRead / TOTAL_PAGES) + 1),
    page: Math.min(TOTAL_PAGES, page),
    juz: juzOfPage(page),
    done: k.pagesRead >= total,
    minutesToday: Math.max(0, target - readToday) * 2,
  };
}
