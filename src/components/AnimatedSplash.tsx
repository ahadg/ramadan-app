// Noor's opening, shown over the app on a cold start. It picks up from the native
// splash (same mark, size and background), so the handoff can't be seen. Then:
//   1. moonlight blooms behind the crescent and stars come out one by one;
//   2. a ring of thirty dots, one for each night, lights up around it;
//   3. lanterns are lowered on their cords and sway;
//   4. a band of light crosses the mark and the name rises;
//   5. everything lifts away into the app.
// Runs on the UI thread (Reanimated). Reduce Motion gets a short plain fade.
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, Extrapolation, ReduceMotion, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { colors, fonts } from '@/theme/tokens';
import { Lantern } from './Lantern';

const MARK = require('../../assets/splash-icon.png');
/** Must match the expo-splash-screen config in app.json (backgroundColor, imageWidth). */
export const SPLASH_BG = '#0D1227';
const SIZE = 200;
const GLOW = 560;
const RING = 148;
const INTRO_MS = 2900;

// Scattered but the same on every launch.
const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const STARS = Array.from({ length: 34 }, (_, i) => ({ x: rand(i), y: rand(i + 50), size: 1.5 + rand(i + 90) * 2.2, at: 0.05 + rand(i + 130) * 0.55 }));

function Star({ t, s, w, h }: { t: SharedValue<number>; s: (typeof STARS)[number]; w: number; h: number }) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [s.at, s.at + 0.1, s.at + 0.2], [0, 1, 0.55], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(t.value, [s.at, s.at + 0.1, s.at + 0.2], [0, 1.6, 1], Extrapolation.CLAMP) }],
  }));
  return <Animated.View style={[{ position: 'absolute', left: s.x * w, top: s.y * h, width: s.size, height: s.size, borderRadius: s.size, backgroundColor: '#FFF4D6' }, style]} />;
}

/** One of the thirty nights around the crescent; the last ten are larger. */
function Night({ t, n }: { t: SharedValue<number>; n: number }) {
  const a = ((n / 30) * 2 - 0.5) * Math.PI;
  const d = n >= 20 ? 6 : 4;
  const at = 0.16 + n * 0.012;
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [at, at + 0.06], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(t.value, [at, at + 0.05, at + 0.12], [0, 1.9, 1], Extrapolation.CLAMP) }],
  }));
  return <Animated.View style={[{ position: 'absolute', left: RING + 10 + Math.cos(a) * RING - d / 2, top: RING + 10 + Math.sin(a) * RING - d / 2, width: d, height: d, borderRadius: d, backgroundColor: n >= 20 ? colors.goldBright : colors.moon }, style]} />;
}

function Letter({ t, ch, i }: { t: SharedValue<number>; ch: string; i: number }) {
  const at = 0.5 + i * 0.045;
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [at, at + 0.14], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(t.value, [at, at + 0.2], [26, 0], { extrapolateLeft: Extrapolation.CLAMP, extrapolateRight: Extrapolation.CLAMP }) }],
  }));
  return <Animated.Text style={[styles.letter, style]}>{ch}</Animated.Text>;
}

type Props = {
  /** True once fonts and saved data are loaded, so the app underneath can be shown. */
  ready: boolean;
  onDone: () => void;
};

export function AnimatedSplash({ ready, onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [drawn, setDrawn] = useState(false);
  const [played, setPlayed] = useState(false);
  const t = useSharedValue(0); // the intro, 0 to 1
  const out = useSharedValue(0); // the exit, 0 to 1

  // Wait for the mark to be drawn and the fonts to load, then swap the native splash for this one.
  useEffect(() => {
    if (!drawn || !ready) return;
    SplashScreen.hideAsync().catch(() => {});
    const ms = still ? 500 : INTRO_MS;
    t.value = withTiming(1, { duration: ms, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    const buzz = still || Platform.OS === 'web' ? null : setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {}), ms * 0.5);
    const end = setTimeout(() => setPlayed(true), ms);
    return () => {
      if (buzz) clearTimeout(buzz);
      clearTimeout(end);
    };
  }, [drawn, ready, still, t]);

  useEffect(() => {
    if (!played) return;
    out.value = withDelay(120, withTiming(1, { duration: still ? 250 : 520, easing: Easing.in(Easing.cubic), reduceMotion: ReduceMotion.Never }, (ok) => {
      if (ok) scheduleOnRN(onDone);
    }), ReduceMotion.Never);
  }, [played, still, out, onDone]);

  const root = useAnimatedStyle(() => ({ opacity: interpolate(out.value, [0.25, 1], [1, 0], Extrapolation.CLAMP) }));
  const stage = useAnimatedStyle(() => ({
    transform: [
      { translateY: still ? 0 : interpolate(t.value, [0.42, 0.62], [0, -54], { extrapolateLeft: Extrapolation.CLAMP, extrapolateRight: Extrapolation.CLAMP, }) - out.value * 60 },
      { scale: still ? 1 : 1 + out.value * 0.18 },
    ],
  }));
  const glow = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.25, 1], [0, 1, 0.8], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(t.value, [0, 0.4, 1], [0.4, 1, 1.08], Extrapolation.CLAMP) }],
  }));
  const sheen = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.38, 0.45, 0.58, 0.64], [0, 0.35, 0.35, 0], Extrapolation.CLAMP),
    transform: [{ translateX: interpolate(t.value, [0.38, 0.64], [-SIZE, SIZE], Extrapolation.CLAMP) }, { rotate: '18deg' }],
  }));
  const lanterns = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(1 - Math.pow(1 - interpolate(t.value, [0.22, 0.62], [0, 1], Extrapolation.CLAMP), 3), [0, 1], [-height * 0.5, 0]) - out.value * 220 }],
  }));
  const words = useAnimatedStyle(() => ({ opacity: 1 - out.value, transform: [{ translateY: out.value * 20 }] }));
  const tagline = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [0.74, 0.88], [0, 1], Extrapolation.CLAMP) }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, root]} accessibilityLabel="Noor is opening" accessible>
      {still ? null : STARS.map((s, i) => <Star key={i} t={t} s={s} w={width} h={height} />)}
      {still || !ready ? null : (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, lanterns]}>
          <View style={{ position: 'absolute', left: width * 0.1 }}><Lantern cord={height * 0.17} size={40} /></View>
          <View style={{ position: 'absolute', left: width * 0.28 }}><Lantern cord={height * 0.08} size={26} delay={180} tint={colors.moon} /></View>
          <View style={{ position: 'absolute', right: width * 0.26 }}><Lantern cord={height * 0.06} size={28} delay={90} tint="#FDBA74" /></View>
          <View style={{ position: 'absolute', right: width * 0.08 }}><Lantern cord={height * 0.14} size={46} delay={260} /></View>
        </Animated.View>
      )}
      <Animated.View style={[styles.stage, stage]}>
        <Animated.View style={[styles.glow, glow]}>
          <Svg width={GLOW} height={GLOW}>
            <Defs>
              <RadialGradient id="bloom" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={colors.gold} stopOpacity={0.34} />
                <Stop offset="0.45" stopColor="#5563B8" stopOpacity={0.16} />
                <Stop offset="1" stopColor="#5563B8" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={GLOW / 2} cy={GLOW / 2} r={GLOW / 2} fill="url(#bloom)" />
          </Svg>
        </Animated.View>
        {still ? null : <View style={styles.ring}>{Array.from({ length: 30 }, (_, n) => <Night key={n} t={t} n={n} />)}</View>}
        <Animated.Image source={MARK} onLoad={() => setDrawn(true)} onError={() => setDrawn(true)} fadeDuration={0} style={{ width: SIZE, height: SIZE }} />
        {still ? null : (
          <View pointerEvents="none" style={styles.sheenBox}>
            <Animated.View style={[styles.sheen, sheen]}>
              <LinearGradient colors={['rgba(255,244,214,0)', '#FFF4D6', 'rgba(255,244,214,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
            </Animated.View>
          </View>
        )}
      </Animated.View>
      {ready ? (
        <Animated.View style={[styles.words, { top: height / 2 + 112 }, words]}>
          <View style={{ flexDirection: 'row' }}>{'Noor'.split('').map((ch, i) => <Letter key={i} t={t} ch={ch} i={i} />)}</View>
          <Animated.View style={[{ alignItems: 'center' }, tagline]}>
            <Text style={styles.tagline}>Light for every night of Ramadan</Text>
          </Animated.View>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: SPLASH_BG, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  stage: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: GLOW, height: GLOW },
  ring: { position: 'absolute', width: RING * 2 + 20, height: RING * 2 + 20 },
  sheenBox: { position: 'absolute', width: SIZE * 0.8, height: SIZE * 0.8, borderRadius: SIZE, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  sheen: { width: 64, height: SIZE * 1.4 },
  words: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 4 },
  letter: { fontFamily: fonts.serifBold, fontSize: 52, lineHeight: 62, color: colors.goldBright, letterSpacing: 1 },
  tagline: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 24, color: colors.textMuted },
});
