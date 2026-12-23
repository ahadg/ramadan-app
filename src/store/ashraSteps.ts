// The small daily steps of the three tens (app/ashra), ticked per Ramadan day.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Steps ticked, by "<ramadanKey>-<day>". */
export const useAshraSteps = create<{ done: Record<string, boolean>; toggle: (k: string) => void }>()(
  persist((set) => ({ done: {}, toggle: (k) => set((s) => ({ done: { ...s.done, [k]: !s.done[k] } })) }), {
    name: 'noor.ashraSteps.v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ done }) => ({ done }),
  }),
);
