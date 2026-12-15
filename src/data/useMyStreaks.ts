// The current user's streaks across the app, counted from what was really logged.
import type { IconName } from '@/components/ui';
import { useDevotion } from './DevotionContext';
import { dayKey } from './khatam';
import { useTahajjud } from './TahajjudContext';

export type MyStreak = { id: string; label: string; days: number; icon: IconName; color: string; doneToday: boolean };

/** Days in a row ending today, or yesterday while today isn't done yet. */
export function daysInARow(days: string[] = [], now = new Date()) {
  const set = new Set(days);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function useMyStreaks() {
  const t = useTahajjud();
  const d = useDevotion();
  const today = dayKey(new Date());
  const from = (days: string[] | undefined) => ({ days: daysInARow(days), doneToday: !!days?.includes(today) });

  const streaks: MyStreak[] = [
    { id: 'tahajjud', label: 'Tahajjud', days: t.streak, icon: 'moon-waning-crescent', color: '#A78BFA', doneToday: t.prayedTonight > 0 },
    { id: 'tasbih', label: 'Tasbih', ...from(d.tasbihDays), icon: 'fingerprint', color: '#4EDEA3' },
    { id: 'quran', label: 'Quran', ...from(d.quranDays), icon: 'book-open-page-variant', color: '#60A5FA' },
    { id: 'azkar', label: 'Azkar', ...from(d.azkarDays), icon: 'hands-pray', color: '#F472B6' },
  ];
  return { streaks, total: streaks.reduce((a, s) => a + s.days, 0) };
}
