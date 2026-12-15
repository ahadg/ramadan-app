// User settings, saved on the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CITIES, type MethodId } from '@/lib/cities';

export type Place = { name: string; lat: number; lng: number };

type Settings = {
  name: string;
  cityId: string;
  /** Set by "Use my location"; wins over cityId. */
  custom?: Place;
  method: MethodId;
  madhab: 'shafi' | 'hanafi';
  /** Moon-sighting adjustment to the calculated Hijri date (−2…+2 days). */
  hijriOffset: number;
  /** Preview a Ramadan day outside Ramadan (null = follow the calendar). */
  previewDay: number | null;
  set: (p: Partial<Omit<Settings, 'set'>>) => void;
};

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      name: 'Friend',
      cityId: 'makkah',
      method: 'UmmAlQura',
      madhab: 'shafi',
      hijriOffset: 0,
      previewDay: null,
      set: (p) => set(p),
    }),
    { name: 'noor.settings.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export function usePlace(): Place {
  const { cityId, custom } = useSettings();
  if (custom) return custom;
  const c = CITIES.find((x) => x.id === cityId) ?? CITIES[0];
  return { name: c.name, lat: c.lat, lng: c.lng };
}
