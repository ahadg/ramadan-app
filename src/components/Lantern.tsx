// A hanging Ramadan lantern (fanous) that swings gently on its cord.
import { useEffect } from 'react';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export function Lantern({ cord, size = 44, delay = 0, tint = colors.goldBright }: { /** length of the cord above it */ cord: number; size?: number; delay?: number; tint?: string }) {
  const swing = useSharedValue(0);
  const flame = useSharedValue(0.7);
  useEffect(() => {
    const side = (to: number, ms: number) => withTiming(to, { duration: ms, easing: Easing.inOut(Easing.sin) });
    // A wide first swing that settles into a slow sway.
    swing.value = withDelay(delay, withSequence(side(9, 700), side(-6, 1100), withRepeat(withSequence(side(3, 1700), side(-3, 1700)), -1, true)), ReduceMotion.System);
    flame.value = withRepeat(withSequence(side(1, 900), side(0.65, 1300)), -1, true, undefined, ReduceMotion.System);
  }, [swing, flame, delay]);
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }] }));
  const light = useAnimatedStyle(() => ({ opacity: flame.value }));
  const w = size;
  const h = size * 1.5;
  const halo = size * 2.4;
  const id = `lantern${cord}${size}`;
  return (
    <Animated.View pointerEvents="none" style={[{ alignItems: 'center', width: w, height: cord + h, transformOrigin: 'top' }, turn]}>
      <Svg width={2} height={cord}><Rect width={1.2} height={cord} fill={tint} opacity={0.5} /></Svg>
      <Animated.View style={[{ position: 'absolute', top: cord + h / 2 - halo / 2, left: w / 2 - halo / 2 }, light]}>
        <Svg width={halo} height={halo}>
          <Defs>
            <RadialGradient id={`${id}h`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={tint} stopOpacity={0.5} />
              <Stop offset="1" stopColor={tint} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={halo / 2} cy={halo / 2} r={halo / 2} fill={`url(#${id}h)`} />
        </Svg>
      </Animated.View>
      <Svg width={w} height={h} viewBox="0 0 40 60">
        <Defs>
          <LinearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFF1C9" />
            <Stop offset="1" stopColor={tint} stopOpacity={0.35} />
          </LinearGradient>
        </Defs>
        <Circle cx={20} cy={4} r={3} stroke={tint} strokeWidth={1.6} fill="none" />
        <Path d="M20 7 C26 10 30 14 31 19 L9 19 C10 14 14 10 20 7 Z" fill={tint} />
        <Path d="M8 21 L32 21 L35 35 L29 49 L11 49 L5 35 Z" fill={`url(#${id}g)`} stroke={tint} strokeWidth={1.6} strokeLinejoin="round" />
        <Path d="M16 21 L14 35 L17 49 M24 21 L26 35 L23 49 M5 35 L35 35" stroke={tint} strokeWidth={1.1} fill="none" />
        <Path d="M11 51 L29 51 L27 55 L13 55 Z" fill={tint} />
        <Circle cx={20} cy={58} r={1.6} fill={tint} />
      </Svg>
    </Animated.View>
  );
}
