// Backup and sync of your Ramadan record with your account (GET/PUT /sync).
// Anyone signed in can restore; saving needs Tariq+ (the server checks too).
//
// Three documents are kept: the prayer log and the Quran/khatam record, in the
// Tariq app's own format, and `tariq.ramadan.v1`, which is only Noor's.
// If two phones changed the same document, both sides are merged, never dropped.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { KhatamPlan } from '@/data/khatam';
import { useKhatamSettings } from '@/data/khatam';
import { useKhatamGoal } from '@/data/ramadanKhatam';
import { useQada } from '@/data/qada';
import { useCircles } from '@/store/circles';
import { useDhikr } from '@/store/dhikr';
import { useFastQada } from '@/store/fastQada';
import { useGiving } from '@/store/giving';
import { useTracker } from '@/store/tracker';
import { ApiError, api } from './api';
import { useAccount } from './account';

const PRAYERS = 'tariq.prayers.v1';
const DEVOTION = 'tariq.devotion.v1';
const RAMADAN = 'tariq.ramadan.v1';
type Json = Record<string, unknown>;
type Item = { key: string; version: number; data: Json | null };

/* ---------- merging (pure) ---------- */

/** The same text for the same data, whatever order its keys are in (the server reorders them). */
export const stable = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map((x) => stable(x ?? null)).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `${JSON.stringify(k)}:${stable(x)}`).join(',')}}`
      : JSON.stringify(v ?? null);

const union = <T,>(a: T[] = [], b: T[] = [], id: (x: T) => string = String) => [...new Map([...a, ...b].map((x) => [id(x), x])).values()];

export function mergePrayers(a: Json, b: Json): Json {
  const out: Json = { ...a };
  for (const [day, ids] of Object.entries(b)) out[day] = union(a[day] as string[], ids as string[]);
  return out;
}

const mergePlan = (a: KhatamPlan | null, b: KhatamPlan | null) => (!a || !b ? (a ?? b) : a.startedAt === b.startedAt ? (a.pagesRead >= b.pagesRead ? a : b) : a.startedAt > b.startedAt ? a : b);

/** `a` is this phone: its reciter, downloads and today's counts stay. */
export function mergeDevotion(a: Json, b: Json): Json {
  type D = { plan: KhatamPlan | null; bookmarks?: { surah: number; ayah: number; at: number }[]; lastRead?: { at: number } | null };
  const x = a as D;
  const y = b as D;
  const days = (k: string) => union(a[k] as string[], b[k] as string[]).sort().slice(-400);
  return {
    ...b,
    ...a,
    plan: mergePlan(x.plan ?? null, y.plan ?? null),
    bookmarks: union(x.bookmarks, y.bookmarks, (m) => `${m.surah}:${m.ayah}`),
    lastRead: (x.lastRead?.at ?? 0) >= (y.lastRead?.at ?? 0) ? (x.lastRead ?? null) : y.lastRead,
    quranDays: days('quranDays'),
    tasbihDays: days('tasbihDays'),
    azkarDays: days('azkarDays'),
  };
}

type Day = { deeds: Record<string, boolean | undefined>; note?: string };
type Giving = { gifts: { id: string }[]; paidOn?: string };
type RamadanDoc = {
  days: Record<string, Day>;
  earlier: number;
  madeUp: string[];
  giving: Record<string, Giving>;
  khatam: { ramadan: string; goal: number; finishBy: number; base: number };
  completed: number;
};

export function mergeRamadan(a: RamadanDoc, b: RamadanDoc): RamadanDoc {
  const days = { ...b.days };
  for (const [k, d] of Object.entries(a.days)) days[k] = { ...days[k], ...d, note: d.note || days[k]?.note, deeds: { ...days[k]?.deeds, ...Object.fromEntries(Object.entries(d.deeds).filter(([, on]) => on)) } };
  const giving = { ...b.giving };
  for (const [k, g] of Object.entries(a.giving)) giving[k] = { ...giving[k], ...g, paidOn: g.paidOn ?? giving[k]?.paidOn, gifts: union(giving[k]?.gifts, g.gifts, (x) => x.id) };
  return {
    days,
    giving,
    earlier: a.earlier || b.earlier,
    madeUp: union(a.madeUp, b.madeUp).sort(),
    khatam: a.khatam.ramadan >= b.khatam.ramadan ? a.khatam : b.khatam,
    completed: Math.max(a.completed, b.completed),
  };
}

/* ---------- this phone's side ---------- */

const real = (k: string) => !k.startsWith('preview');
const ramadanDoc = (): RamadanDoc => {
  const { ramadan, goal, finishBy, base } = useKhatamGoal.getState();
  const q = useFastQada.getState();
  return {
    days: Object.fromEntries(Object.entries(useTracker.getState().days).filter(([k]) => real(k))) as RamadanDoc['days'],
    earlier: q.earlier,
    madeUp: q.madeUp,
    giving: Object.fromEntries(Object.entries(useGiving.getState().years).filter(([k]) => real(k))),
    khatam: real(ramadan) ? { ramadan, goal, finishBy, base } : { ramadan: '', goal: 1, finishBy: 29, base: 0 },
    completed: useKhatamSettings.getState().completed,
  };
};

async function readLocal(key: string): Promise<Json | null> {
  if (key === RAMADAN) return ramadanDoc() as unknown as Json;
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as Json) : null;
}

async function writeLocal(key: string, data: Json) {
  if (key !== RAMADAN) return AsyncStorage.setItem(key, JSON.stringify(data));
  const d = data as unknown as RamadanDoc;
  useTracker.setState((s) => ({ days: { ...s.days, ...(d.days as typeof s.days) } }));
  useFastQada.setState({ earlier: d.earlier, madeUp: d.madeUp });
  useGiving.setState((s) => ({ years: { ...s.years, ...(d.giving as typeof s.years) } }));
  if (d.khatam.ramadan) useKhatamGoal.setState(d.khatam);
  useKhatamSettings.setState({ completed: d.completed });
}

const merge = (key: string, mine: Json | null, theirs: Json): Json =>
  !mine ? theirs : key === PRAYERS ? mergePrayers(mine, theirs) : key === DEVOTION ? mergeDevotion(mine, theirs) : (mergeRamadan(mine as unknown as RamadanDoc, theirs as unknown as RamadanDoc) as unknown as Json);

/* ---------- one person's data per account ---------- */

const STORES = [useTracker, useFastQada, useGiving, useKhatamGoal, useKhatamSettings, useCircles, useDhikr, useQada] as const;
const CONTEXT_KEYS = [PRAYERS, DEVOTION];

/** Another person signed in on this phone: put the last person's record away and bring back theirs. */
async function switchOwner(from: string, to: string) {
  const names = [...CONTEXT_KEYS, ...STORES.map((s) => s.persist.getOptions().name!)];
  for (const k of names) {
    const raw = await AsyncStorage.getItem(k);
    if (raw) await AsyncStorage.setItem(`stash.${from}.${k}`, raw);
  }
  await AsyncStorage.multiRemove(CONTEXT_KEYS);
  for (const s of STORES as unknown as { setState: (x: unknown, replace: true) => void; getInitialState: () => unknown }[]) s.setState(s.getInitialState(), true);
  for (const k of names) {
    const raw = await AsyncStorage.getItem(`stash.${to}.${k}`);
    if (raw) await AsyncStorage.setItem(k, raw);
  }
  for (const s of STORES) if (await AsyncStorage.getItem(`stash.${to}.${s.persist.getOptions().name}`)) await s.persist.rehydrate();
}

/* ---------- the sync itself ---------- */

type State = {
  /** Whose record is on this phone. Null until someone signs in. */
  owner: string | null;
  /** Server version of each document, as of the last sync */
  versions: Record<string, number>;
  /** When each document was last saved to the account */
  savedAt: number | null;
  /** Goes up when saved data was replaced, so the screens read it again. */
  epoch: number;
  busy: boolean;
  error: string | null;
  run: () => Promise<void>;
};

let running: Promise<void> | null = null;

export const useSync = create<State>()(
  persist(
    (set, get) => {
      /** Saves one document; on a conflict merges and tries once more. True when the local copy changed. */
      const push = async (key: string, again = true): Promise<boolean> => {
        const data = await readLocal(key);
        if (!data) return false;
        const r = await api<{ saved: { key: string; version: number }[]; conflicts: Item[] }>('/sync', { method: 'PUT', body: { items: [{ key, baseVersion: get().versions[key] ?? 0, data }] } });
        for (const s of r.saved) set((x) => ({ versions: { ...x.versions, [s.key]: s.version } }));
        const c = r.conflicts[0];
        if (!c) return false;
        set((x) => ({ versions: { ...x.versions, [key]: c.version } }));
        if (c.data) await writeLocal(key, merge(key, data, c.data));
        if (again) await push(key, false);
        return !!c.data;
      };

      const work = async () => {
        const { userId } = useAccount.getState();
        if (!userId) return;
        await Promise.all(STORES.map((s) => (s.persist.hasHydrated() ? null : new Promise<void>((ok) => { const off = s.persist.onFinishHydration(() => { off(); ok(); }); }))));
        let changed = false;
        const { owner } = get();
        if (owner !== userId) {
          if (owner) {
            await switchOwner(owner, userId);
            changed = true;
          }
          set({ owner: userId, versions: {}, savedAt: null });
        }
        try {
          const { items } = await api<{ items: Item[] }>('/sync');
          const server: Record<string, string> = {};
          for (const it of items) {
            if (![PRAYERS, DEVOTION, RAMADAN].includes(it.key) || !it.data) continue;
            server[it.key] = stable(it.data);
            if (it.version === get().versions[it.key]) continue; // ours was the last change
            const mine = await readLocal(it.key);
            const next = merge(it.key, mine, it.data);
            if (stable(next) !== stable(mine)) {
              await writeLocal(it.key, next);
              changed = true;
            }
            set((s) => ({ versions: { ...s.versions, [it.key]: it.version } }));
          }
          let error: string | null = null;
          if (useAccount.getState().plus) {
            for (const key of [PRAYERS, DEVOTION, RAMADAN]) {
              const mine = await readLocal(key);
              if (!mine || stable(mine) === server[key]) continue;
              try {
                if (await push(key)) changed = true;
              } catch (e) {
                // A server that doesn't know Noor's document yet still keeps the other two.
                if (key === RAMADAN && e instanceof ApiError && e.status === 400) error = 'Prayers and Quran are backed up. Fasts and Taraweeh wait for a server update.';
                else throw e;
              }
            }
            set({ savedAt: Date.now() });
          }
          set({ error });
        } catch (e) {
          set({ error: e instanceof ApiError && e.status === 0 ? 'Offline. Your record is safe on this phone.' : e instanceof Error ? e.message : String(e) });
        }
        if (changed) set((s) => ({ epoch: s.epoch + 1 }));
      };

      return {
        owner: null,
        versions: {},
        savedAt: null,
        epoch: 0,
        busy: false,
        error: null,
        run: () => {
          if (running) return running;
          set({ busy: true });
          running = work()
            .catch(() => {})
            .finally(() => {
              running = null;
              set({ busy: false });
            });
          return running;
        },
      };
    },
    { name: 'noor.sync.v1', storage: createJSONStorage(() => AsyncStorage), partialize: ({ owner, versions, savedAt }) => ({ owner, versions, savedAt }) },
  ),
);

/** Syncs on sign-in, and when the app opens or goes to the background. Returns a stop function. */
export function startSync() {
  const go = () => void useSync.getState().run();
  const begin = () => {
    if (useSync.persist.hasHydrated()) go();
    else useSync.persist.onFinishHydration(go);
  };
  begin();
  let last = AppState.currentState;
  const app = AppState.addEventListener('change', (s) => {
    if (s !== last && (s === 'active' || s === 'background')) go();
    last = s;
  });
  const account = useAccount.subscribe((a, b) => {
    if (a.userId !== b.userId || (a.plus && !b.plus)) go();
  });
  return () => {
    app.remove();
    account();
  };
}
