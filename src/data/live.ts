// What people are doing right now, counted by the server (src/server/live.ts).
// Nothing is shown until it answers: the app never makes numbers up.
import type { Href } from 'expo-router';
import type { IconName } from '@/components/ui';
import type { PrayerClock } from '@/lib/prayerClock';

import type { LiveSummary } from '@/server/live';

export type LiveActivity = {
  id: string;
  /** Reads after the number: "1,284 reciting azkar". */
  doing: string;
  title: string;
  count: number;
  icon: IconName;
  color: string;
  href: Href;
  action: string;
};

/** Tahajjud leads at night; the open prayer leads by day. Empty until the server answers. */
export function liveActivities({ current, isNight }: PrayerClock, real: LiveSummary | null): LiveActivity[] {
  if (!real) return [];
  const n = (id: keyof LiveSummary['counts']) => real.counts[id] ?? 0;
  const prayer: LiveActivity[] = current
    ? [{ id: 'prayer', doing: `praying ${current.name}`, title: `Praying ${current.name}`, count: n('prayer'), icon: 'mosque', color: '#F5C869', href: '/prayer', action: 'Join' }]
    : [];
  const tahajjud: LiveActivity[] = isNight
    ? [{ id: 'tahajjud', doing: 'up for night prayer', title: 'Up for night prayer', count: n('tahajjud'), icon: 'moon-waning-crescent', color: '#A78BFA', href: '/tahajjud', action: 'Join' }]
    : [];
  return [
    ...tahajjud,
    ...prayer,
    { id: 'quran', doing: 'reading Quran', title: 'Reading Quran', count: n('quran'), icon: 'book-open-page-variant', color: '#60A5FA', href: '/quran', action: 'Join' },
    { id: 'tasbih', doing: 'doing tasbih', title: 'Doing tasbih', count: n('tasbih'), icon: 'dots-circle', color: '#F472B6', href: '/tasbih', action: 'Join' },
    { id: 'azkar', doing: 'reciting azkar', title: 'Reciting azkar', count: n('azkar'), icon: 'hands-pray', color: '#4EDEA3', href: '/azkar', action: 'Join' },
  ];
}
