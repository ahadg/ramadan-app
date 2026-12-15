// First-launch onboarding: a few quiet pages showing what Noor offers, then
// sign-in. Shown once per phone (see data/onboarding.ts and the Stack.Protected
// groups in _layout). Each page has its own small illustration built from the
// app's palette; they fade and drift in as you swipe.
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, type ScrollViewInstance, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BreathingOrb, Stars } from '@/components/Ambient';
import { Lantern } from '@/components/Lantern';
import { LogoMark } from '@/components/Logo';
import { GoldButton, Icon, type IconName, T } from '@/components/ui';
import { useOnboarding } from '@/data/onboarding';
import { colors, fonts, radius } from '@/theme/tokens';

type Accent = 'gold' | 'emerald';
const tint = (a: Accent) => (a === 'gold' ? colors.gold : colors.emeraldBright);
const stroke = (a: Accent) => (a === 'gold' ? colors.goldStroke : colors.emeraldStroke);

/* ---------- Illustration pieces ---------- */

/** Concentric hairline rings with a glowing gradient disc in the middle. */
function Halo({ accent, icon, size = 120, children }: { accent: Accent; icon?: IconName; size?: number; children?: ReactNode }) {
  const c = tint(accent);
  return (
    <View style={{ width: 280, height: 280, alignItems: 'center', justifyContent: 'center' }}>
      {[280, 216, 160].map((d, i) => (
        <View key={d} style={{ position: 'absolute', width: d, height: d, borderRadius: d / 2, borderWidth: 1, borderColor: stroke(accent), opacity: 0.25 + i * 0.2 }} />
      ))}
      <View style={{ position: 'absolute', width: size * 1.6, height: size * 1.6, borderRadius: size, backgroundColor: c, opacity: 0.08 }} />
      <LinearGradient
        colors={accent === 'gold' ? ['rgba(255,213,107,0.28)', 'rgba(245,200,105,0.06)'] : ['rgba(78,222,163,0.28)', 'rgba(16,185,129,0.06)']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: stroke(accent), alignItems: 'center', justifyContent: 'center' }}
      >
        {children ?? (icon ? <Icon name={icon} size={size * 0.42} color={c} /> : null)}
      </LinearGradient>
    </View>
  );
}

/** A small glass chip floating around the halo. */
function Float({ top, left, right, bottom, icon, label, accent = 'gold' }: { top?: number; left?: number; right?: number; bottom?: number; icon?: IconName; label: string; accent?: Accent }) {
  return (
    <View style={{ position: 'absolute', top, left, right, bottom, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 11, borderRadius: radius.full, borderWidth: 1, borderColor: stroke(accent), backgroundColor: 'rgba(13,21,39,0.88)' }}>
      {icon ? <Icon name={icon} size={13} color={tint(accent)} /> : null}
      <Text style={{ fontFamily: fonts.semibold, fontSize: 12, color: colors.text }}>{label}</Text>
    </View>
  );
}

function Stage({ children }: { children: ReactNode }) {
  return <View style={{ width: 300, height: 300, alignItems: 'center', justifyContent: 'center' }}>{children}</View>;
}

/* ---------- Pages ---------- */

type Page = { key: string; accent: Accent; kicker: string; title: string; body: string; art: ReactNode };

const PAGES: Page[] = [
  {
    key: 'welcome',
    accent: 'gold',
    kicker: 'Assalamu alaikum',
    title: 'Every night of\nRamadan counts',
    body: 'Noor keeps your fasts, prayers, Quran and nights together in one calm place.',
    art: (
      <Stage>
        <View style={{ position: 'absolute', top: -20, left: 18 }}><Lantern cord={46} size={34} /></View>
        <View style={{ position: 'absolute', top: -20, right: 22 }}><Lantern cord={24} size={40} delay={200} /></View>
        <BreathingOrb colors={['rgba(255,213,107,0.35)', 'rgba(184,196,255,0.06)']} size={190} period={4500}>
          <LogoMark size={108} />
        </BreathingOrb>
      </Stage>
    ),
  },
  {
    key: 'fast',
    accent: 'gold',
    kicker: 'Suhoor and iftar',
    title: 'Know the moment\nto the second',
    body: 'A live countdown for where you are, reminders before suhoor ends and iftar begins, and the Adhan when it is time.',
    art: (
      <Stage>
        <Halo accent="gold" icon="weather-sunset-down" />
        <Float top={30} left={6} icon="weather-sunset-up" label="Suhoor ends" />
        <Float top={78} right={0} icon="weather-sunset-down" label="Iftar" />
        <Float bottom={60} left={4} icon="volume-high" label="Adhan" accent="emerald" />
        <Float bottom={20} right={18} icon="widgets-outline" label="On your home screen" />
      </Stage>
    ),
  },
  {
    key: 'month',
    accent: 'emerald',
    kicker: 'Your thirty days',
    title: 'See the month\nfill with light',
    body: 'Mark each fast and Taraweeh, plan your khatam by the night you choose, and keep track of fasts to make up.',
    art: (
      <Stage>
        <View style={{ width: 230, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {Array.from({ length: 30 }, (_, i) => (
            <View key={i} style={{ width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: i < 18 ? colors.emeraldStroke : i >= 20 && i % 2 === 0 ? colors.goldStroke : colors.glassStrokeStrong, backgroundColor: i < 18 ? colors.emeraldSoft : colors.glass1 }}>
              {i < 18 ? <Icon name="check" size={14} color={colors.emeraldBright} /> : i >= 20 && i % 2 === 0 ? <Icon name="star-four-points" size={11} color={colors.gold} /> : null}
            </View>
          ))}
        </View>
      </Stage>
    ),
  },
  {
    key: 'nights',
    accent: 'gold',
    kicker: 'The last ten nights',
    title: 'Seek the Night\nof Decree',
    body: 'A plan for each night, the dua the Prophet ﷺ taught Aisha (ra), and an alarm for the last third.',
    art: (
      <Stage>
        <Halo accent="gold" icon="star-crescent" />
        <Float top={28} right={6} icon="alarm" label="Last third" />
        <Float top={108} left={0} icon="hands-pray" label="Dua" accent="emerald" />
        <Float bottom={28} left={50} icon="star-four-points" label="Odd nights" />
      </Stage>
    ),
  },
  {
    key: 'together',
    accent: 'emerald',
    kicker: 'Together',
    title: 'Ramadan is better\nshared',
    body: 'Keep streaks with friends, share reflections, and split a family khatam between everyone at home.',
    art: (
      <Stage>
        <Halo accent="emerald" icon="account-group" />
        <Float top={34} left={2} icon="book-multiple" label="Family khatam" />
        <Float bottom={64} right={0} icon="account-heart" label="Buddy streaks" accent="emerald" />
      </Stage>
    ),
  },
];

/* ---------- Screen ---------- */

export default function Onboarding() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const finish = useOnboarding((o) => o.finish);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scroller = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const last = index === PAGES.length - 1;
  const compact = height < 720;

  const goTo = (i: number) => {
    scroller.current?.scrollTo({ x: i * width, animated: true });
    indexRef.current = i;
    setIndex(i);
  };
  const done = (mode: 'signup' | 'signin') => {
    Haptics.selectionAsync().catch(() => {});
    // Marking it seen swaps this screen for sign-in (see the guards in _layout).
    finish(mode);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.void }}>
      <LinearGradient colors={['#1A2150', colors.void, colors.void]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      {/* Each page tints the sky a little: gold or emerald, cross-fading as you swipe. */}
      {PAGES.map((p, i) => (
        <Animated.View
          key={p.key}
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { opacity: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [0, 1, 0], extrapolate: 'clamp' }) },
          ]}
        >
          <LinearGradient colors={[p.accent === 'gold' ? 'rgba(245,200,105,0.13)' : 'rgba(16,185,129,0.14)', 'transparent']} locations={[0, 0.6]} style={StyleSheet.absoluteFill} />
        </Animated.View>
      ))}
      <Stars count={30} />

      {/* Top bar: brand + skip */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, height: insets.top + 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 15, letterSpacing: 3, color: colors.gold }}>NOOR</Text>
        {last ? null : (
          <Pressable accessibilityRole="button" onPress={() => goTo(PAGES.length - 1)} hitSlop={12} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 })}>
            <T v="labelMd" color={colors.textMuted}>Skip</T>
          </Pressable>
        )}
      </View>

      <Animated.ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: Platform.OS !== 'web',
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => {
            const i = Math.round(e.nativeEvent.contentOffset.x / width);
            if (i !== indexRef.current && i >= 0 && i < PAGES.length) {
              indexRef.current = i;
              setIndex(i);
              Haptics.selectionAsync().catch(() => {});
            }
          },
        })}
        style={{ flex: 1 }}
      >
        {PAGES.map((p, i) => {
          const range = [(i - 1) * width, i * width, (i + 1) * width];
          const fade = scrollX.interpolate({ inputRange: range, outputRange: [0, 1, 0], extrapolate: 'clamp' });
          const drift = scrollX.interpolate({ inputRange: range, outputRange: [width * 0.35, 0, -width * 0.35], extrapolate: 'clamp' });
          const lift = scrollX.interpolate({ inputRange: range, outputRange: [24, 0, 24], extrapolate: 'clamp' });
          const scale = scrollX.interpolate({ inputRange: range, outputRange: [0.85, 1, 0.85], extrapolate: 'clamp' });
          return (
            <View key={p.key} style={{ width, flex: 1, paddingHorizontal: 28, justifyContent: 'center' }}>
              <Animated.View style={{ alignItems: 'center', opacity: fade, transform: [{ translateX: drift }, { scale: compact ? Animated.multiply(scale, 0.82) : scale }] }}>
                {p.art}
              </Animated.View>
              <Animated.View style={{ marginTop: compact ? 8 : 28, gap: 12, opacity: fade, transform: [{ translateY: lift }] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 18, height: 1.5, borderRadius: 1, backgroundColor: tint(p.accent) }} />
                  <T v="labelXs" color={tint(p.accent)}>{p.kicker}</T>
                </View>
                <T v="displayHero" style={{ fontSize: compact ? 32 : 36, lineHeight: compact ? 38 : 43 }}>{p.title}</T>
                <T v="bodyLg" color={colors.textMuted} style={{ maxWidth: 360 }}>{p.body}</T>
              </Animated.View>
            </View>
          );
        })}
      </Animated.ScrollView>

      {/* Bottom: progress + actions */}
      <View style={{ paddingHorizontal: 28, paddingBottom: insets.bottom + 20, paddingTop: 12, gap: 18 }}>
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="adjustable" accessibilityLabel={`Page ${index + 1} of ${PAGES.length}`}>
          {PAGES.map((p, i) => (
            <Pressable key={p.key} onPress={() => goTo(i)} hitSlop={6}>
              <View style={{ height: 6, width: i === index ? 26 : 6, borderRadius: 3, backgroundColor: i === index ? tint(PAGES[index].accent) : i < index ? 'rgba(248,250,252,0.35)' : 'rgba(248,250,252,0.14)' }} />
            </Pressable>
          ))}
        </View>
        <View style={{ gap: 12 }}>
          {last ? (
            <GoldButton label="Create my account" icon="arrow-right" onPress={() => done('signup')} />
          ) : (
            <GoldButton label={index === 0 ? 'Show me' : 'Continue'} icon="arrow-right" onPress={() => goTo(index + 1)} />
          )}
          {last ? (
            <Pressable accessibilityRole="button" onPress={() => { Haptics.selectionAsync().catch(() => {}); useOnboarding.setState({ seen: true, guest: true }); }} style={({ pressed }) => ({ alignSelf: 'center', paddingVertical: 6, opacity: pressed ? 0.6 : 1 })}>
              <T v="labelMd" color={colors.text}>Continue without an account</T>
            </Pressable>
          ) : null}
          {/* Always here, so someone setting up a new phone can go straight to sign-in. */}
          <Pressable accessibilityRole="button" onPress={() => done('signin')} style={({ pressed }) => ({ alignSelf: 'center', paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}>
              <T v="bodyMd" color={colors.textMuted}>
                I already have an account · <T v="bodyMd" color={colors.gold} style={{ fontFamily: fonts.semibold }}>Sign in</T>
              </T>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
