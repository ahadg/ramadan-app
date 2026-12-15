// Ramadan reminders. Prayer times move every day, so instead of repeating alarms
// we schedule one-off notifications for the next few days and plan them again
// whenever the app opens or a setting changes. Only 4 days ahead: iPhone keeps at
// most 64 waiting notifications, and the Adhan, khatam and alarms need room too.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { IconName } from '@/components/ui';
import { isOddNight } from '@/data/ramadan';
import { timesFor } from '@/lib/prayerTimes';
import { hijriWithOffset } from '@/lib/today';

export type ReminderId = 'suhoor' | 'iftar' | 'taraweeh' | 'qiyam' | 'oddNight' | 'dhikr' | 'fitr';

export const REMINDERS: { id: ReminderId; title: string; detail: string; icon: IconName; offsetLabel?: string; offsets?: number[] }[] = [
  { id: 'suhoor', title: 'Suhoor', detail: 'Before Fajr, so you can eat and make dua', icon: 'weather-sunset-up', offsetLabel: 'min before Fajr', offsets: [15, 30, 45, 60] },
  { id: 'iftar', title: 'Iftar', detail: 'A little before Maghrib, time for dua', icon: 'weather-sunset-down', offsetLabel: 'min before Maghrib', offsets: [0, 5, 10, 15] },
  { id: 'taraweeh', title: 'Taraweeh', detail: 'After Isha', icon: 'mosque', offsetLabel: 'min after Isha', offsets: [0, 15, 30] },
  { id: 'dhikr', title: 'Evening dhikr', detail: 'Before Maghrib', icon: 'fingerprint' },
  { id: 'qiyam', title: 'Last third of the night', detail: 'In the last ten nights, for night prayer', icon: 'star-crescent' },
  { id: 'oddNight', title: 'Odd night', detail: 'At Maghrib, before nights 21, 23, 25, 27 and 29', icon: 'star-four-points' },
  { id: 'fitr', title: 'Zakat al-Fitr', detail: 'Days 27 to 29, until you mark it paid', icon: 'hand-coin-outline' },
];

type R = { on: boolean; offset: number };
export type ReminderItems = Record<ReminderId, R>;
type RemindersState = { items: ReminderItems; set: (id: ReminderId, p: Partial<R>) => void };

const DEFAULTS: ReminderItems = {
  suhoor: { on: true, offset: 45 },
  iftar: { on: true, offset: 10 },
  taraweeh: { on: true, offset: 15 },
  dhikr: { on: false, offset: 0 },
  qiyam: { on: true, offset: 0 },
  oddNight: { on: true, offset: 0 },
  fitr: { on: true, offset: 0 },
};

export const useReminders = create<RemindersState>()(
  persist((set) => ({ items: DEFAULTS, set: (id, p) => set((s) => ({ items: { ...s.items, [id]: { ...s.items[id], ...p } } })) }), {
    name: 'noor.reminders.v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ items }) => ({ items }),
    // Reminders added in a later version start with their defaults.
    merge: (saved, now) => ({ ...now, items: { ...DEFAULTS, ...(saved as Partial<RemindersState> | undefined)?.items } }),
  }),
);

export const canNotify = Platform.OS !== 'web';
const TAG = 'noor-ramadan';
const DAYS = 4;

export type Planned = { at: Date; title: string; body: string; route: string };
export type PlanOptions = { hijriOffset: number; fitrPaid: boolean; /** Sunday and Wednesday evening, for a fast to make up */ qadaLeft: number };

/** The reminders for the next few days (pure, so it can be checked). */
export function ramadanReminders(items: ReminderItems, o: PlanOptions, now = new Date()): Planned[] {
  const out: Planned[] = [];
  const min = (date: Date, m: number) => new Date(date.getTime() + m * 60000);
  for (let i = 0; i < DAYS; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const h = hijriWithOffset(d, o.hijriOffset);
    const t = timesFor(d);
    const tomorrow = hijriWithOffset(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), o.hijriOffset);
    const clock = (hh: number, mm = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm);
    if (items.dhikr.on) out.push({ at: min(t.maghrib, -40), title: 'Evening dhikr', body: 'A quiet moment before Maghrib for dhikr and dua.', route: '/dhikr' });
    // Taraweeh starts on the evening before the first fast.
    if (tomorrow.month === 9 && items.taraweeh.on) out.push({ at: min(t.isha, items.taraweeh.offset), title: tomorrow.day === 1 ? 'The first Taraweeh' : 'Taraweeh', body: 'Standing in prayer in Ramadan with faith, hoping for reward from Allah.', route: '/taraweeh' });
    if (h.month !== 9) {
      if (o.qadaLeft > 0 && tomorrow.month !== 9 && (d.getDay() === 0 || d.getDay() === 3)) {
        out.push({ at: clock(20), title: 'Fast tomorrow?', body: `Tomorrow is ${d.getDay() === 0 ? 'Monday' : 'Thursday'}. You have ${o.qadaLeft} fast${o.qadaLeft === 1 ? '' : 's'} to make up.`, route: '/fasting' });
      }
      continue;
    }
    if (items.suhoor.on) out.push({ at: min(t.fajr, -items.suhoor.offset), title: 'Suhoor time', body: `Fajr in ${items.suhoor.offset} minutes. There is blessing in suhoor.`, route: '/' });
    if (items.iftar.on) out.push({ at: min(t.maghrib, -items.iftar.offset), title: items.iftar.offset ? `Iftar in ${items.iftar.offset} minutes` : 'Iftar time', body: 'Make dua now, for yourself and for others.', route: '/duas' });
    if (items.fitr.on && !o.fitrPaid && h.day >= 27) out.push({ at: clock(12), title: 'Zakat al-Fitr', body: 'It is due before the Eid prayer, for you and everyone you support.', route: '/giving' });
    // The night after day d is night h.day + 1.
    const night = h.day + 1;
    if (tomorrow.month !== 9) continue;
    if (items.oddNight.on && isOddNight(night)) out.push({ at: t.maghrib, title: `Tonight is night ${night}`, body: 'Seek Laylat al-Qadr. Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni.', route: '/qadr' });
    if (items.qiyam.on && night >= 21) out.push({ at: t.lastThird, title: 'The last third of the night', body: 'A time when dua is answered (Bukhari 1145).', route: '/qadr' });
  }
  return out.filter((x) => x.at > now && !Number.isNaN(x.at.getTime()));
}

let planning: Promise<number> = Promise.resolve(0);

/** Cancels ours and schedules the next few days. Returns how many were scheduled. */
export function planReminders(items: ReminderItems, o: PlanOptions, ask = false): Promise<number> {
  planning = planning
    .catch(() => 0)
    .then(async () => {
      if (!canNotify) return 0;
      const perm = ask ? await Notifications.requestPermissionsAsync() : await Notifications.getPermissionsAsync();
      if (!perm.granted) return 0;
      const pending = await Notifications.getAllScheduledNotificationsAsync();
      await Promise.all(pending.filter((n) => n.content.data?.tag === TAG).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
      const list = ramadanReminders(items, o);
      await Promise.all(
        list.map((x) =>
          Notifications.scheduleNotificationAsync({
            content: { title: x.title, body: x.body, sound: true, data: { route: x.route, tag: TAG } },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: x.at },
          }),
        ),
      );
      return list.length;
    });
  return planning;
}
