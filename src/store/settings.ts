// Ramadan settings, saved on the device. Where you are and how times are worked
// out live in data/prayerSettings; your name comes from your account.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Settings = {
  /** Moon-sighting adjustment to the calculated Hijri date (−2…+2 days). */
  hijriOffset: number;
  /** Preview a Ramadan day outside Ramadan (null = follow the calendar). */
  previewDay: number | null;
  set: (p: Partial<Omit<Settings, 'set'>>) => void;
};

export const useSettings = create<Settings>()(
  persist((set) => ({ hijriOffset: 0, previewDay: null, set: (p) => set(p) }), {
    name: 'noor.settings.v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ hijriOffset, previewDay }) => ({ hijriOffset, previewDay }),
  }),
);
