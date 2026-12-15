import { ramadanKey, ramadanState } from '@/lib/today';
import { useFastQada, useFastsOwed } from '@/store/fastQada';
import { useGiving } from '@/store/giving';
import { useReminders } from '@/store/reminders';
import { useSettings } from '@/store/settings';

/** What the Ramadan reminders depend on, shared with the Settings screen. */
export function useReminderPlan() {
  const items = useReminders((s) => s.items);
  const hijriOffset = useSettings((s) => s.hijriOffset);
  const { left } = useFastsOwed();
  const remind = useFastQada((s) => s.remind);
  const key = ramadanKey(ramadanState(new Date(), false, hijriOffset));
  const fitrPaid = !!useGiving((s) => s.years[key]?.paidOn);
  return { items, options: { hijriOffset, fitrPaid, qadaLeft: remind ? left : 0 } };
}
