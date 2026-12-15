// Works out what Noor's four widgets show over the next days (pure).
//   FastWidget    countdown to iftar or the end of suhoor
//   PrayerWidget  next prayer, and today's five
//   MonthWidget   day of Ramadan and the fasts kept
//   KhatamWidget  how far the khatam is, and today's pages
import { khatamStatus, type KhatamPlan } from '@/data/khatam';
import { isOddNight } from '@/data/ramadan';
import { PRAYER_META, fmtTime, timesFor, type PrayerId } from '@/lib/prayerTimes';
import { dateKey, ramadanKey, ramadanState } from '@/lib/today';
import { trackKey, type DayLog } from '@/store/tracker';
import type { WidgetEntry, WidgetPlan } from './types';

const DAYS = 8;

export type WidgetInput = {
  hijriOffset: number;
  place: string;
  history: Record<string, PrayerId[]>;
  log: Record<string, DayLog>;
  fastsLeft: number;
  khatam: { plan: KhatamPlan | null; goal: number; finished: number; progress: number };
};

export function planWidgets(x: WidgetInput, now = new Date()): WidgetPlan {
  const fast: WidgetEntry[] = [];
  const prayer: WidgetEntry[] = [];
  const month: WidgetEntry[] = [];
  const khatam: WidgetEntry[] = [];

  for (let i = -1; i < DAYS; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const midday = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12);
    const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    const t = timesFor(day);
    const tn = timesFor(next);
    const r = ramadanState(midday, false, x.hijriOffset);
    const rn = ramadanState(new Date(next.getTime() + 43200000), false, x.hijriOffset);
    const times = [
      { name: 'Suhoor ends', time: fmtTime(t.fajr) },
      { name: 'Iftar', time: fmtTime(t.maghrib) },
    ];

    // Fasting
    if (r.inRamadan) fast.push({ at: +t.fajr, from: +t.fajr, until: +t.maghrib, label: `Ramadan ${r.day}`, title: 'Iftar in', line: `Maghrib ${fmtTime(t.maghrib)} · ${x.place}`, items: times, url: 'noor://' });
    else fast.push({ at: +day, label: `Ramadan ${r.year}`, title: 'Begins in', big: `${r.daysUntil} day${r.daysUntil === 1 ? '' : 's'}`, line: `Fajr ${fmtTime(t.fajr)} · Maghrib ${fmtTime(t.maghrib)}`, url: 'noor://' });
    if (rn.inRamadan) fast.push({ at: +t.maghrib, from: +t.maghrib, until: +tn.fajr, label: `Night ${rn.day}`, title: 'Suhoor ends in', line: `Fajr ${fmtTime(tn.fajr)} · ${x.place}`, items: [{ name: 'Suhoor ends', time: fmtTime(tn.fajr) }, { name: 'Iftar', time: fmtTime(tn.maghrib) }], url: 'noor://' });

    // Prayers: each entry runs from one prayer to the next.
    const done = x.history[dateKey(day)] ?? [];
    const items = (now_?: PrayerId) => PRAYER_META.map((p) => ({ name: p.name, time: fmtTime(t[p.id]), done: done.includes(p.id), now: p.id === now_ }));
    prayer.push({ at: +day, from: +day, until: +t.fajr, label: 'Next prayer', title: 'Fajr', line: `${fmtTime(t.fajr)} · ${x.place}`, items: items(), url: 'noor://prayer' });
    PRAYER_META.forEach((p, k) => {
      const n = PRAYER_META[k + 1];
      const at = n ? t[n.id] : tn.fajr;
      prayer.push({ at: +t[p.id], from: +t[p.id], until: +at, label: 'Next prayer', title: n?.name ?? 'Fajr', line: `${fmtTime(at)} · ${x.place}`, items: items(p.id), url: 'noor://prayer' });
    });

    // The month
    if (r.inRamadan) {
      const key = ramadanKey(r);
      const fasts = Array.from({ length: 30 }, (_, k) => x.log[trackKey(key, k + 1)]?.fast);
      const kept = fasts.filter((f) => f?.kept).length;
      const dots = fasts.map((f, k) => (f ? (f.kept ? 'k' : 'm') : k + 1 === r.day ? 't' : k + 1 > r.day && isOddNight(k + 1) ? 'o' : '.')).join('');
      month.push({ at: +day, label: `Ramadan ${r.year}`, title: `Day ${r.day}`, short: String(r.day), big: `${kept} kept`, progress: Math.min(1, r.day / 30), line: x.fastsLeft ? `${x.fastsLeft} to make up` : `${30 - r.day} days left`, dots, url: 'noor://fasting' });
    } else {
      month.push({ at: +day, short: String(r.daysUntil), label: 'Before Ramadan', title: x.fastsLeft ? 'Fasts to make up' : 'Nothing owed', big: x.fastsLeft ? String(x.fastsLeft) : `${r.daysUntil} days`, line: x.fastsLeft ? `${r.daysUntil} days left to do it` : 'until Ramadan', url: 'noor://fasting' });
    }

    // The khatam
    const { plan, goal, finished, progress } = x.khatam;
    if (!plan) khatam.push({ at: +day, label: 'My khatam', title: 'Start a plan', big: '0%', short: '0%', progress: 0, line: 'Finish the Quran this Ramadan', url: 'noor://quran' });
    else {
      const s = khatamStatus(plan, i === 0 ? now : midday);
      khatam.push({
        at: +day,
        label: goal > 1 ? `Khatam ${Math.min(goal, finished + (s.done ? 0 : 1))} of ${goal}` : 'My khatam',
        title: s.done ? 'Complete' : `Juz ${s.juz}`,
        big: `${Math.round(progress * 100)}%`,
        short: `${Math.round(progress * 100)}%`,
        progress: Math.min(1, Math.max(0, progress)),
        line: s.done ? 'Alhamdulillah' : s.leftToday ? `${s.leftToday} pages left today` : 'Today’s portion done',
        url: 'noor://quran',
      });
    }
  }

  const end = +new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS);
  const tidy = (list: WidgetEntry[]) => {
    const ok = list.filter((e) => Number.isFinite(e.at) && (e.until === undefined || (Number.isFinite(e.until) && e.until > (e.from ?? e.at)))).sort((a, b) => a.at - b.at);
    const current = ok.findLastIndex((e) => e.at <= +now);
    // After the last planned day the widget asks for the app instead of showing old times.
    return [...ok.slice(Math.max(0, current)).filter((e) => e.at < end), { at: end, label: 'Noor', title: 'Open Noor', line: 'to refresh this widget', url: 'noor://' }];
  };
  return { FastWidget: tidy(fast), PrayerWidget: tidy(prayer), MonthWidget: tidy(month), KhatamWidget: tidy(khatam) };
}
