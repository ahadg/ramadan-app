// Prayer times as Dates for the Ramadan screens. The numbers come from one place,
// data/prayerSettings (your location, method, Asr school, minute corrections), so
// the countdown, the Adhan, the reminders and the widgets always agree.
import { currentPlace, timesFor as minutesFor } from '@/data/prayerSettings';

export type PrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const PRAYER_META: { id: PrayerId; name: string; arabic: string; icon: import('@/components/ui').IconName }[] = [
  { id: 'fajr', name: 'Fajr', arabic: 'الفجر', icon: 'weather-sunset-up' },
  { id: 'dhuhr', name: 'Dhuhr', arabic: 'الظهر', icon: 'white-balance-sunny' },
  { id: 'asr', name: 'Asr', arabic: 'العصر', icon: 'weather-partly-cloudy' },
  { id: 'maghrib', name: 'Maghrib', arabic: 'المغرب', icon: 'weather-sunset-down' },
  { id: 'isha', name: 'Isha', arabic: 'العشاء', icon: 'weather-night' },
];

export type DayTimes = Record<PrayerId, Date> & {
  sunrise: Date;
  /** Start of the last third of the night that follows this day. */
  lastThird: Date;
};

const at = (day: Date, minutes: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, Math.round(minutes));

/** One day's times at the chosen place. Suhoor ends at Fajr; iftar is at Maghrib. */
export function timesFor(date: Date): DayTimes {
  const t = minutesFor(date);
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const fajrNext = at(next, minutesFor(next).fajr);
  const maghrib = at(date, t.maghrib);
  return {
    fajr: at(date, t.fajr),
    sunrise: at(date, t.sunrise),
    dhuhr: at(date, t.dhuhr),
    asr: at(date, t.asr),
    maghrib,
    isha: at(date, t.isha),
    lastThird: new Date(maghrib.getTime() + ((fajrNext.getTime() - maghrib.getTime()) * 2) / 3),
  };
}

export const placeName = () => currentPlace().name;

const pad = (n: number) => String(n).padStart(2, '0');

export { fmtDate as fmtTime } from '@/lib/timeFormat';

export const fmtCountdown = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};

export const fmtDuration = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60000));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
};
