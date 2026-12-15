// Dhikr counts per day and all-time, saved on the device.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { dhikrById } from '@/data/dhikr';
import { dateKey } from '@/lib/today';

type DhikrState = {
  selected: string;
  /** dateKey -> dhikr id -> count */
  byDay: Record<string, Record<string, number>>;
  total: number;
  select: (id: string) => void;
  tap: (id?: string) => number;
  reset: (id?: string) => void;
};

export const useDhikr = create<DhikrState>()(
  persist(
    (set, get) => ({
      selected: 'subhanallah',
      byDay: {},
      total: 0,
      select: (id) => set({ selected: id }),
      tap: (idArg) => {
        const id = idArg ?? get().selected;
        const k = dateKey();
        const day = get().byDay[k] ?? {};
        const n = (day[id] ?? 0) + 1;
        const target = dhikrById(id).target;
        if (n % target === 0) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        set((s) => ({ byDay: { ...s.byDay, [k]: { ...day, [id]: n } }, total: s.total + 1 }));
        return n;
      },
      reset: (idArg) => {
        const id = idArg ?? get().selected;
        const k = dateKey();
        set((s) => ({ byDay: { ...s.byDay, [k]: { ...(s.byDay[k] ?? {}), [id]: 0 } } }));
      },
    }),
    { name: 'noor.dhikr.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const todayTotal = (byDay: Record<string, Record<string, number>>) => Object.values(byDay[dateKey()] ?? {}).reduce((a, b) => a + b, 0);
