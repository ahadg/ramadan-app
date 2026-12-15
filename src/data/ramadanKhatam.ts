// Your khatam in Ramadan: one to three completions, finished by a night you
// choose. It drives the same plan the reader and the reminders use
// (data/khatam.ts), so pages marked anywhere count here.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ramadanKey, type RamadanState } from '@/lib/today';
import { useDevotion } from './DevotionContext';
import { MINUTES_PER_PAGE, askReminderPermission, khatamStatus, resumeAt, useKhatamSettings } from './khatam';
import { TOTAL_PAGES } from './quran';

type State = {
  /** The Ramadan this was set up for */
  ramadan: string;
  /** How many khatams this Ramadan */
  goal: number;
  /** Finish before this night */
  finishBy: number;
  /** Khatams completed before this Ramadan's first one */
  base: number;
  set: (p: Partial<Omit<State, 'set'>>) => void;
};

export const useKhatamGoal = create<State>()(
  persist((set) => ({ ramadan: '', goal: 1, finishBy: 29, base: 0, set: (p) => set(p) }), {
    name: 'noor.khatamGoal.v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ ramadan, goal, finishBy, base }) => ({ ramadan, goal, finishBy, base }),
  }),
);

export const FINISH_NIGHTS = [27, 29, 30];

export function useRamadanKhatam(r: RamadanState) {
  const d = useDevotion();
  const g = useKhatamGoal();
  const completed = useKhatamSettings((s) => s.completed);
  const key = ramadanKey(r);
  const active = r.inRamadan && g.ramadan === key;
  const plan = d.plan;
  const st = plan ? khatamStatus(plan) : null;
  const finished = active ? Math.max(0, completed - g.base) : 0;
  const goal = active ? g.goal : 1;
  const allDone = active && finished >= goal;

  /** Days for each khatam still to read, today included. */
  const daysEach = (want: number, night: number, done: number) => Math.max(1, Math.floor(Math.max(1, night - r.day) / Math.max(1, want - done)));
  const start = (want: number, night: number) => {
    g.set({ ramadan: key, goal: want, finishBy: night, base: completed });
    d.startPlan(daysEach(want, night, 0));
    askReminderPermission();
  };

  return {
    /** Set up for this Ramadan */
    active,
    plan,
    st,
    goal,
    finishBy: active ? g.finishBy : 29,
    finished,
    allDone,
    progress: active ? Math.min(1, (finished * TOTAL_PAGES + (plan && !st?.done ? plan.pagesRead : 0)) / (goal * TOTAL_PAGES)) : plan ? plan.pagesRead / TOTAL_PAGES : 0,
    minutesLeft: (st?.leftToday ?? 0) * MINUTES_PER_PAGE,
    /** Pages a day for a choice, shown before starting. */
    pagesADay: (want: number, night: number) => Math.ceil(TOTAL_PAGES / daysEach(want, night, 0)),
    start,
    /** Keep the pages already read and finish by the chosen night. */
    adopt: (night: number) => {
      if (!plan) return;
      g.set({ ramadan: key, goal: 1, finishBy: night, base: completed });
      d.editPlan({ days: (st?.day ?? 1) - 1 + daysEach(1, night, 0) });
    },
    nextRound: () => d.startPlan(daysEach(goal, g.finishBy, finished)),
    change: (want: number, night: number) => {
      g.set({ goal: want, finishBy: night });
      if (plan && st && !st.done) d.editPlan({ days: st.day - 1 + daysEach(want, night, finished) });
    },
    resume: plan ? resumeAt(plan) : null,
  };
}
