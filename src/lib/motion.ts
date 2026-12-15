// Reduce Motion for the endless background animations (glows, orbs, pulses).
import { AccessibilityInfo, type Animated } from 'react-native';

let reduced = false;
AccessibilityInfo.isReduceMotionEnabled().then((on) => (reduced = on)).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => (reduced = on));

/** Starts a decorative loop, unless the phone asks for less motion. */
export function startLoop(loop: Animated.CompositeAnimation) {
  if (!reduced) loop.start();
}
