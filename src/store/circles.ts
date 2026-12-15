// Circles: doing Ramadan together. A khatam circle splits the 30 juz between
// members so the group finishes the Quran together; a dhikr circle counts
// toward one shared goal. Iftar gatherings can be joined too.
//
// SAMPLE: everything lives on this device, with sample members, until a backend
// exists (Supabase/Firebase…). Screens only use this store, so swapping the
// storage for a server later does not change them.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const ME = 'me';

export type Member = { id: string; name: string; color: string };
export type JuzSlot = { by?: string; done: boolean };
export type Message = { id: string; by: string; text: string; at: number };

export type Circle = {
  id: string;
  name: string;
  code: string;
  kind: 'khatam' | 'dhikr';
  intention?: string;
  /** Ramadan day to finish by. */
  finishBy: number;
  members: Member[];
  juz: JuzSlot[];
  /** Completed khatams so far. */
  khatams: number;
  dhikr?: { id: string; goal: number; count: number; mine: number };
  messages: Message[];
  joined: boolean;
};

export type Gathering = { id: string; title: string; kind: 'iftar' | 'taraweeh' | 'qiyam' | 'charity'; place: string; when: string; host: string; going: number; joined: boolean };

const COLORS = ['#EEC14A', '#4EDEA3', '#B8C4FF', '#F9A8D4', '#FDBA74', '#67E8F9', '#C4B5FD'];
const member = (id: string, name: string, i: number): Member => ({ id, name, color: COLORS[i % COLORS.length] });

const slots = (assign: Record<number, [string, boolean]>): JuzSlot[] =>
  Array.from({ length: 30 }, (_, i) => (assign[i + 1] ? { by: assign[i + 1][0], done: assign[i + 1][1] } : { done: false }));

const SEED: Circle[] = [
  {
    id: 'family',
    name: 'Family Khatam',
    code: 'FAM786',
    kind: 'khatam',
    intention: 'For our grandparents, may Allah have mercy on them',
    finishBy: 27,
    members: [member(ME, 'You', 0), member('ammi', 'Ammi', 1), member('abu', 'Abu', 2), member('sara', 'Sara', 3), member('bilal', 'Bilal', 4)],
    juz: slots({ 1: ['ammi', true], 2: ['ammi', true], 3: ['abu', true], 4: ['sara', true], 5: ['sara', false], 6: ['bilal', true], 7: ['abu', false], 8: ['ammi', false], 11: ['bilal', false] }),
    khatams: 0,
    messages: [
      { id: 'm1', by: 'ammi', text: 'Bismillah! Pick your juz, let’s finish before the 27th night insha’Allah.', at: Date.now() - 86400000 * 2 },
      { id: 'm2', by: 'sara', text: 'Juz 4 done, alhamdulillah. Taking 5 next.', at: Date.now() - 3600000 * 5 },
    ],
    joined: true,
  },
  {
    id: 'masjid',
    name: 'Masjid An-Nur Youth',
    code: 'NUR030',
    kind: 'khatam',
    finishBy: 29,
    members: [member(ME, 'You', 0), member('zayd', 'Zayd', 1), member('yusuf', 'Yusuf', 2), member('aisha', 'Aisha', 3), member('omar', 'Omar', 4), member('maryam', 'Maryam', 5)],
    juz: slots({ 1: ['zayd', true], 2: ['zayd', true], 3: ['yusuf', true], 4: ['aisha', true], 5: ['aisha', true], 6: ['omar', true], 7: ['maryam', true], 8: ['maryam', true], 9: ['yusuf', true], 10: ['zayd', true], 11: ['aisha', true], 12: ['omar', false], 13: ['maryam', false], 14: ['yusuf', false] }),
    khatams: 1,
    messages: [{ id: 'm1', by: 'zayd', text: 'Round 2 started! Who takes 15–20?', at: Date.now() - 7200000 }],
    joined: true,
  },
  {
    id: 'salawat',
    name: '100k Salawat',
    code: 'SAL100',
    kind: 'dhikr',
    intention: 'Salawat on the Prophet ﷺ before Eid',
    finishBy: 30,
    members: [member(ME, 'You', 0), member('khadija', 'Khadija', 1), member('ibrahim', 'Ibrahim', 2), member('hamza', 'Hamza', 3)],
    juz: slots({}),
    khatams: 0,
    dhikr: { id: 'salawat', goal: 100000, count: 38450, mine: 0 },
    messages: [],
    joined: true,
  },
];

const DISCOVER: Circle[] = [
  {
    id: 'sisters',
    name: 'Sisters’ Ramadan Circle',
    code: 'SIS114',
    kind: 'khatam',
    finishBy: 29,
    members: [member('hafsa', 'Hafsa', 1), member('amina', 'Amina', 2), member('zainab', 'Zainab', 3)],
    juz: slots({ 1: ['hafsa', true], 2: ['amina', false] }),
    khatams: 0,
    messages: [],
    joined: false,
  },
  {
    id: 'istighfar',
    name: 'Last Ten Istighfar',
    code: 'AFW021',
    kind: 'dhikr',
    intention: 'Seeking pardon in the last ten nights',
    finishBy: 30,
    members: [member('tariq', 'Tariq', 1), member('noor', 'Noor', 2)],
    juz: slots({}),
    khatams: 0,
    dhikr: { id: 'astaghfirullah', goal: 50000, count: 12100, mine: 0 },
    messages: [],
    joined: false,
  },
];

const GATHERINGS: Gathering[] = [
  { id: 'g1', title: 'Community iftar', kind: 'iftar', place: 'Masjid An-Nur hall', when: 'Daily at Maghrib', host: 'Masjid An-Nur', going: 142, joined: false },
  { id: 'g2', title: 'Taraweeh, 1 juz a night', kind: 'taraweeh', place: 'Masjid An-Nur', when: 'After Isha', host: 'Imam Abdullah', going: 380, joined: false },
  { id: 'g3', title: 'Odd-night qiyam', kind: 'qiyam', place: 'Central Masjid', when: 'Nights 21, 23, 25, 27, 29 · 1:30 AM', host: 'Youth committee', going: 96, joined: false },
  { id: 'g4', title: 'Iftar packs for families', kind: 'charity', place: 'Food bank, Main St', when: 'Saturdays · 4 PM', host: 'Omar S.', going: 24, joined: false },
];

const code = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

type CirclesState = {
  circles: Circle[];
  discover: Circle[];
  gatherings: Gathering[];
  create: (c: { name: string; kind: Circle['kind']; intention?: string; finishBy: number; dhikrId?: string; goal?: number }) => string;
  join: (codeOrId: string) => string | undefined;
  leave: (id: string) => void;
  claim: (id: string, juz: number) => void;
  release: (id: string, juz: number) => void;
  complete: (id: string, juz: number) => void;
  addDhikr: (id: string, n: number) => void;
  send: (id: string, text: string) => void;
  toggleGathering: (id: string) => void;
};

export const useCircles = create<CirclesState>()(
  persist(
    (set, get) => ({
      circles: SEED,
      discover: DISCOVER,
      gatherings: GATHERINGS,
      create: ({ name, kind, intention, finishBy, dhikrId, goal }) => {
        const id = `c${Date.now()}`;
        const c: Circle = {
          id,
          name,
          code: code(),
          kind,
          intention,
          finishBy,
          members: [member(ME, 'You', 0)],
          juz: slots({}),
          khatams: 0,
          dhikr: kind === 'dhikr' ? { id: dhikrId ?? 'salawat', goal: goal ?? 10000, count: 0, mine: 0 } : undefined,
          messages: [],
          joined: true,
        };
        set((s) => ({ circles: [c, ...s.circles] }));
        return id;
      },
      join: (q) => {
        const key = q.trim().toUpperCase();
        const found = get().discover.find((c) => c.code === key || c.id === q);
        if (!found) return undefined;
        const joined: Circle = { ...found, joined: true, members: [member(ME, 'You', 0), ...found.members] };
        set((s) => ({ circles: [joined, ...s.circles], discover: s.discover.filter((c) => c.id !== found.id) }));
        return joined.id;
      },
      leave: (id) => set((s) => ({ circles: s.circles.filter((c) => c.id !== id) })),
      claim: (id, n) => update(set, id, (c) => (c.juz[n - 1].by ? c : { ...c, juz: c.juz.map((j, i) => (i === n - 1 ? { by: ME, done: false } : j)) })),
      release: (id, n) => update(set, id, (c) => ({ ...c, juz: c.juz.map((j, i) => (i === n - 1 && j.by === ME && !j.done ? { done: false } : j)) })),
      complete: (id, n) =>
        update(set, id, (c) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          const juz = c.juz.map((j, i) => (i === n - 1 ? { by: j.by ?? ME, done: true } : j));
          // Whole Quran done: count the khatam and open a new round.
          if (juz.every((j) => j.done)) return { ...c, khatams: c.khatams + 1, juz: slots({}), messages: [...c.messages, { id: `k${Date.now()}`, by: 'noor', text: `Khatam #${c.khatams + 1} complete! Allahumma taqabbal. Make the dua of khatam together.`, at: Date.now() }] };
          return { ...c, juz };
        }),
      addDhikr: (id, n) => update(set, id, (c) => (c.dhikr ? { ...c, dhikr: { ...c.dhikr, count: c.dhikr.count + n, mine: c.dhikr.mine + n } } : c)),
      send: (id, text) => update(set, id, (c) => ({ ...c, messages: [...c.messages, { id: `m${Date.now()}`, by: ME, text, at: Date.now() }] })),
      toggleGathering: (id) => set((s) => ({ gatherings: s.gatherings.map((g) => (g.id === id ? { ...g, joined: !g.joined, going: g.going + (g.joined ? -1 : 1) } : g)) })),
    }),
    { name: 'noor.circles.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

function update(set: (f: (s: CirclesState) => Partial<CirclesState>) => void, id: string, f: (c: Circle) => Circle) {
  set((s) => ({ circles: s.circles.map((c) => (c.id === id ? f(c) : c)) }));
}

export const circleProgress = (c: Circle) => (c.kind === 'dhikr' && c.dhikr ? c.dhikr.count / c.dhikr.goal : c.juz.filter((j) => j.done).length / 30);
export const memberOf = (c: Circle, id: string) => c.members.find((m) => m.id === id);

/** Sample "live now" activity for the community strip on Home. */
export const LIVE_ACTIVITY = [
  { name: 'Zayd', text: 'finished Juz 10', icon: 'book-check-outline' as const, color: '#4EDEA3' },
  { name: 'Ammi', text: 'is reading Juz 8', icon: 'book-open-variant' as const, color: '#EEC14A' },
  { name: 'Khadija', text: 'added 500 salawat', icon: 'fingerprint' as const, color: '#B8C4FF' },
  { name: 'Aisha', text: 'is praying Taraweeh', icon: 'mosque' as const, color: '#F9A8D4' },
];
