// Hands the plan to modules/home-widgets, which draws it and wakes at each change.
import { requireOptionalNativeModule } from 'expo';
import type { WidgetPlan } from './types';

const native = requireOptionalNativeModule<{ setPlan: (json: string) => void; pin: (name: string) => boolean }>('HomeWidgets');

export const showWidgets = (plan: WidgetPlan) => native?.setPlan(JSON.stringify(plan));

/** Asks the home screen to add one. Null where that can't be done from the app. */
export const pinWidget: ((name: string) => boolean) | null = native ? (name) => native.pin(name) : null;
