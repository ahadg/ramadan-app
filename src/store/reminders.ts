// Ramadan reminders. Prayer times move every day, so instead of repeating
// alarms we schedule one-off notifications for the next 7 days and re-plan
// whenever the app opens or a setting changes.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { IconName } from '@/components/ui';
import { isOddNight } from '@/data/ramadan';
import { timesFor, type TimesConfig } from '@/lib/prayerTimes';
import { hijriWithOffset } from '@/lib/today';

export type ReminderId = 'suhoor' | 'iftar' | 'taraweeh' | 'quran' | 'qiyam' | 'oddNight' | 'dhikr';

export const REMINDERS: { id: ReminderId; title: string; detail: string; icon: IconName; offsetLabel?: string }[] = [
  { id: 'suhoor', title: 'Suhoor', detail: 'Before Fajr, so you can eat and make dua', icon: 'weather-sunset-up', offsetLabel: 'min before Fajr' },
  { id: 'iftar', title: 'Iftar', detail: 'At Maghrib, with the iftar dua', icon: 'weather-sunset-down', offsetLabel: 'min before Maghrib' },
  { id: 'taraweeh', title: 'Taraweeh', detail: 'After Isha', icon: 'mosque', offsetLabel: 'min after Isha' },
  { id: 'quran', title: 'Daily Quran portion', detail: 'Keep your khatam on track', icon: 'book-open-page-variant' },
  { id: 'dhikr', title: 'Evening dhikr', detail: 'Between Asr and Maghrib, a blessed time for dua', icon: 'fingerprint' },
  { id: 'qiyam', title: 'Last-third qiyam', detail: 'Last ten nights, wake for night prayer', icon: 'star-crescent' },
  { id: 'oddNight', title: 'Odd night alert', detail: 'At Maghrib before nights 21, 23, 25, 27, 29', icon: 'star-four-points' },
];

type R = { on: boolean; offset: number; time?: string };
type RemindersState = {
  items: Record<ReminderId, R>;
  set: (id: ReminderId, p: Partial<R>) => void;
};

export const useReminders = create<RemindersState>()(
  persist(
    (set) => ({
      items: {
        suhoor: { on: true, offset: 45 },
        iftar: { on: true, offset: 10 },
        taraweeh: { on: true, offset: 15 },
        quran: { on: true, offset: 0, time: '14:00' },
        dhikr: { on: false, offset: 0 },
        qiyam: { on: true, offset: 0 },
        oddNight: { on: true, offset: 0 },
      },
      set: (id, p) => set((s) => ({ items: { ...s.items, [id]: { ...s.items[id], ...p } } })),
    }),
    { name: 'noor.reminders.v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const canNotify = Platform.OS !== 'web';
const TAG = 'noor-ramadan';

/** Cancel ours and schedule the next 7 days. Returns how many were scheduled. */
export async function planReminders(items: Record<ReminderId, R>, cfg: TimesConfig, hijriOffset: number, ask = false): Promise<number> {
  if (!canNotify) return 0;
  const perm = ask ? await Notifications.requestPermissionsAsync() : await Notifications.getPermissionsAsync();
  if (!perm.granted) return 0;
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(pending.filter((n) => n.content.data?.tag === TAG).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));

  const now = new Date();
  const out: { at: Date; title: string; body: string; route: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const h = hijriWithOffset(d, hijriOffset);
    // Outside Ramadan only the Quran and dhikr reminders run.
    const ramadan = h.month === 9;
    const t = timesFor(d, cfg);
    const min = (date: Date, m: number) => new Date(date.getTime() + m * 60000);
    if (ramadan && items.suhoor.on) out.push({ at: min(t.fajr, -items.suhoor.offset), title: 'Suhoor time', body: `Fajr in ${items.suhoor.offset} minutes. There is blessing in suhoor.`, route: '/' });
    if (ramadan && items.iftar.on) out.push({ at: min(t.maghrib, -items.iftar.offset), title: items.iftar.offset ? `Iftar in ${items.iftar.offset} minutes` : 'Iftar time', body: 'The dua of the fasting person is not turned back. Make dua now.', route: '/duas' });
    if (ramadan && items.taraweeh.on) out.push({ at: min(t.isha, items.taraweeh.offset), title: 'Taraweeh', body: 'Stand in Ramadan with faith and hope of reward.', route: '/' });
    if (items.quran.on && items.quran.time) {
      const [hh, mm] = items.quran.time.split(':').map(Number);
      out.push({ at: new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm), title: 'Your Quran portion', body: 'A few pages today keeps your khatam on track.', route: '/quran' });
    }
    if (items.dhikr.on) out.push({ at: min(t.maghrib, -40), title: 'Evening dhikr', body: 'The last hour before Maghrib: dhikr and dua.', route: '/dhikr' });
    // The night after day d is night h.day + 1.
    const night = h.day + 1;
    if (ramadan && items.oddNight.on && isOddNight(night)) out.push({ at: t.maghrib, title: `Tonight is night ${night}`, body: 'It may be Laylat al-Qadr. Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni.', route: '/qadr' });
    if (ramadan && items.qiyam.on && night >= 21 && night <= 30) {
      const next = timesFor(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), cfg);
      const lastThird = new Date(t.maghrib.getTime() + ((next.fajr.getTime() - t.maghrib.getTime()) * 2) / 3);
      out.push({ at: lastThird, title: 'The last third of the night', body: 'Allah descends and asks: who is calling Me that I may answer? (Bukhari 1145)', route: '/qadr' });
    }
  }
  const future = out.filter((o) => o.at > now);
  await Promise.all(
    future.map((o) =>
      Notifications.scheduleNotificationAsync({
        content: { title: o.title, body: o.body, sound: true, data: { route: o.route, tag: TAG } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: o.at },
      }),
    ),
  );
  return future.length;
}
