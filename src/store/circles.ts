// Family khatam boards: split the 30 juz between the people at home and tick them
// off together on this phone. You type the names yourself. Nothing here is shared
// with other phones; friends on their own phones are in the Together tab.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const ME = 'me';
export type Member = { id: string; name: string; color: string };
export type JuzSlot = { by?: string; done: boolean };

export type Circle = {
  id: string;
  name: string;
  intention?: string;
  /** Night of Ramadan to finish by. */
  finishBy: number;
  members: Member[];
  juz: JuzSlot[];
  /** Completed khatams so far. */
  khatams: number;
};

const COLORS = ['#EEC14A', '#4EDEA3', '#B8C4FF', '#F9A8D4', '#FDBA74', '#67E8F9', '#C4B5FD', '#A3E635'];
const freeSlots = (): JuzSlot[] => Array.from({ length: 30 }, () => ({ done: false }));

type State = {
  circles: Circle[];
  create: (c: { name: string; intention?: string; finishBy: number; people: string[] }) => string;
  remove: (id: string) => void;
  addMember: (id: string, name: string) => void;
  removeMember: (id: string, member: string) => void;
  /** Give a juz to someone, or free it. */
  assign: (id: string, juz: number, member?: string) => void;
  setDone: (id: string, juz: number, done: boolean) => void;
  /** Share the free juz out evenly. */
  shareOut: (id: string) => void;
};

const member = (name: string, i: number): Member => ({ id: i === 0 ? ME : `p${Date.now()}${i}`, name, color: COLORS[i % COLORS.length] });

export const useCircles = create<State>()(
  persist(
    (set) => {
      const edit = (id: string, f: (c: Circle) => Circle) => set((s) => ({ circles: s.circles.map((c) => (c.id === id ? f(c) : c)) }));
      return {
        circles: [],
        create: ({ name, intention, finishBy, people }) => {
          const id = `c${Date.now()}`;
          set((s) => ({ circles: [{ id, name, intention, finishBy, members: ['You', ...people].map(member), juz: freeSlots(), khatams: 0 }, ...s.circles] }));
          return id;
        },
        remove: (id) => set((s) => ({ circles: s.circles.filter((c) => c.id !== id) })),
        addMember: (id, name) => edit(id, (c) => ({ ...c, members: [...c.members, member(name, c.members.length)] })),
        removeMember: (id, m) => edit(id, (c) => ({ ...c, members: c.members.filter((x) => x.id !== m), juz: c.juz.map((j) => (j.by === m && !j.done ? { done: false } : j)) })),
        assign: (id, n, by) => edit(id, (c) => ({ ...c, juz: c.juz.map((j, i) => (i === n - 1 ? { by, done: false } : j)) })),
        setDone: (id, n, done) =>
          edit(id, (c) => {
            if (done) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            const juz = c.juz.map((j, i) => (i === n - 1 ? { by: j.by ?? ME, done } : j));
            // Whole Quran read: count it and open a new round.
            return juz.every((j) => j.done) ? { ...c, khatams: c.khatams + 1, juz: freeSlots() } : { ...c, juz };
          }),
        shareOut: (id) =>
          edit(id, (c) => {
            const held = Object.fromEntries(c.members.map((m) => [m.id, c.juz.filter((j) => j.by === m.id).length]));
            const juz = c.juz.map((j) => {
              if (j.by || j.done) return j;
              const next = c.members.reduce((a, b) => (held[b.id] < held[a.id] ? b : a));
              held[next.id]++;
              return { by: next.id, done: false };
            });
            return { ...c, juz };
          }),
      };
    },
    {
      name: 'noor.circles.v2', // v1 held sample people
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ circles }) => ({ circles }),
    },
  ),
);

export const circleProgress = (c: Circle) => c.juz.filter((j) => j.done).length / 30;
export const memberOf = (c: Circle, id?: string) => c.members.find((m) => m.id === id);
