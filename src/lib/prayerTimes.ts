// Real prayer times, calculated on the device with the `adhan` library
// (astronomical formulas, no network). The method and Asr madhab come from settings.
import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla, SunnahTimes } from 'adhan';
import type { MethodId } from './cities';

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
  /** Suhoor ends at Fajr (imsak); iftar is at Maghrib. */
  imsak: Date;
  iftar: Date;
  midnight: Date;
  lastThird: Date;
};

export type TimesConfig = { lat: number; lng: number; method: MethodId; madhab: 'shafi' | 'hanafi' };

export function timesFor(date: Date, c: TimesConfig): DayTimes {
  const params = CalculationMethod[c.method]();
  params.madhab = c.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const coords = new Coordinates(c.lat, c.lng);
  const t = new PrayerTimes(coords, date, params);
  const s = new SunnahTimes(t);
  return {
    fajr: t.fajr,
    sunrise: t.sunrise,
    dhuhr: t.dhuhr,
    asr: t.asr,
    maghrib: t.maghrib,
    isha: t.isha,
    imsak: t.fajr,
    iftar: t.maghrib,
    midnight: s.middleOfTheNight,
    lastThird: s.lastThirdOfTheNight,
  };
}

export const qiblaBearing = (lat: number, lng: number) => Qibla(new Coordinates(lat, lng));

export const fmtTime = (d: Date) => {
  const h = d.getHours();
  const m = d.getMinutes();
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export const fmtCountdown = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
};

export const fmtDuration = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60000));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
};
