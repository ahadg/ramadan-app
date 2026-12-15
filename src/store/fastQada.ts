// Fasts to make up (qada). Days you mark as missed in Ramadan count by themselves;
// here are the ones from before you used the app, and the ones you have made up.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useTracker, type DayLog } from './tracker';

type State = {
  /** Owed from earlier Ramadans, entered by hand. */
  earlier: number;
  /** Days (YYYY-MM-DD) a missed fast was made up on. */
  madeUp: string[];
  /** Remind me the evening before Mondays and Thursdays, a good day to make one up. */
  remind: boolean;
  setEarlier: (n: number) => void;
  toggleMadeUp: (day: string) => void;
  setRemind: (on: boolean) => void;
};

export const useFastQada = create<State>()(
  persist(
    (set) => ({
      earlier: 0,
      madeUp: [],
      remind: false,
      setEarlier: (n) => {
        Haptics.selectionAsync().catch(() => {});
        set({ earlier: Math.max(0, Math.min(3650, Math.round(n))) });
      },
      toggleMadeUp: (day) =>
        set((s) => {
          const has = s.madeUp.includes(day);
          if (!has) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return { madeUp: has ? s.madeUp.filter((d) => d !== day) : [...s.madeUp, day].sort() };
        }),
      setRemind: (remind) => set({ remind }),
    }),
    {
      name: 'noor.fastQada.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ earlier, madeUp, remind }) => ({ earlier, madeUp, remind }),
    },
  ),
);

/** Fasts marked missed in real Ramadans (previews don't count). */
export const missedIn = (days: Record<string, DayLog>) => Object.entries(days).filter(([k, d]) => !k.startsWith('preview') && d.fast && !d.fast.kept).length;

export function useFastsOwed() {
  const missed = useTracker((s) => missedIn(s.days));
  const { earlier, madeUp } = useFastQada();
  const total = missed + earlier;
  return { missed, earlier, total, madeUp: madeUp.length, left: Math.max(0, total - madeUp.length) };
}
