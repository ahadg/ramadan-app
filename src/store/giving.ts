// Zakat al-Fitr and sadaqah this Ramadan: who you pay for, whether it is paid, and
// what you gave. A private notebook on your phone; no money moves through the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Gift = { id: string; day: string; amount: number; to?: string };
export type RamadanGiving = { people: number; perPerson: number; paidOn?: string; gifts: Gift[] };
export const EMPTY_GIVING: RamadanGiving = { people: 1, perPerson: 0, gifts: [] };

type State = {
  currency: string;
  years: Record<string, RamadanGiving>;
  setCurrency: (c: string) => void;
  patch: (ramadan: string, p: Partial<RamadanGiving>) => void;
  addGift: (ramadan: string, g: Omit<Gift, 'id'>) => void;
  removeGift: (ramadan: string, id: string) => void;
};

export const useGiving = create<State>()(
  persist(
    (set) => {
      const edit = (r: string, f: (g: RamadanGiving) => RamadanGiving) => set((s) => ({ years: { ...s.years, [r]: f(s.years[r] ?? EMPTY_GIVING) } }));
      return {
        currency: '',
        years: {},
        setCurrency: (currency) => set({ currency: currency.slice(0, 6) }),
        patch: (r, p) => {
          if (p.paidOn) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          edit(r, (g) => ({ ...g, ...p }));
        },
        addGift: (r, gift) => edit(r, (g) => ({ ...g, gifts: [{ ...gift, id: `${Date.now()}` }, ...g.gifts] })),
        removeGift: (r, id) => edit(r, (g) => ({ ...g, gifts: g.gifts.filter((x) => x.id !== id) })),
      };
    },
    { name: 'noor.giving.v1', storage: createJSONStorage(() => AsyncStorage), partialize: ({ currency, years }) => ({ currency, years }) },
  ),
);
