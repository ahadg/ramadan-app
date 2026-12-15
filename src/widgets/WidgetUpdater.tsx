// Keeps the home-screen widgets in step with the app: whenever something they
// show changes, and each time the app opens or is left.
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useDevotion } from '@/data/DevotionContext';
import { usePrayers } from '@/data/PrayerContext';
import { currentPlace, usePrayerSettings } from '@/data/prayerSettings';
import { useRamadanKhatam } from '@/data/ramadanKhatam';
import { ramadanState } from '@/lib/today';
import { useClockFormat } from '@/lib/timeFormat';
import { useFastsOwed } from '@/store/fastQada';
import { useSettings } from '@/store/settings';
import { useTracker } from '@/store/tracker';
import { showWidgets } from './native';
import { planWidgets } from './plan';

export function WidgetUpdater() {
  const [wakes, setWakes] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s !== 'inactive' && setWakes((n) => n + 1));
    return () => sub.remove();
  }, []);
  const { history } = usePrayers();
  const { plan } = useDevotion();
  const ps = usePrayerSettings();
  const h12 = useClockFormat((s) => s.h12);
  const hijriOffset = useSettings((s) => s.hijriOffset);
  const log = useTracker((s) => s.days);
  const { left } = useFastsOwed();
  const k = useRamadanKhatam(ramadanState(new Date(), false, hijriOffset));
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        showWidgets(planWidgets({ hijriOffset, place: currentPlace(ps).name, history, log, fastsLeft: left, khatam: { plan, goal: k.goal, finished: k.finished, progress: k.progress } }));
      } catch (e) {
        if (__DEV__) console.warn('Widgets were not updated', e);
      }
    }, 600);
    return () => clearTimeout(id);
  }, [history, plan, log, left, hijriOffset, h12, k.goal, k.finished, k.progress, ps.place, ps.method, ps.asr, ps.highLat, ps.offsets, wakes]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
