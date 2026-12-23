// Today. The Ramadan home: the moon and day of Ramadan, the fasting arc with
// the iftar/suhoor countdown, quick actions, the together khatam and your own,
// today's prayers, tonight (odd nights of the last ten), today's deeds, and
// what today means. Before Ramadan the same home is shown blurred and locked,
// with the countdown on top.
import { BlurTargetView, BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Stars } from '@/components/Ambient';
import { Lantern } from '@/components/Lantern';
import { FastArc } from '@/components/FastArc';
import { Moon } from '@/components/Moon';
import { Avatar, MyAvatar } from '@/components/Avatar';
import { LivePill } from '@/components/LivePill';
import { Card, Enter, GhostButton, Icon, IconButton, type IconName, Pill, ProgressBar, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { usePrayers } from '@/data/PrayerContext';
import { duaOfDay } from '@/data/duas';
import { actionOf } from '@/data/ashra';
import { PHASES, LAST_TEN_NIGHT, QADR_DUA, SIGNIFICANCE, SUNNAH_OF_FASTING, deedsFor, isOddNight, phaseColor, phaseOf, themeOf, type DeedId } from '@/data/ramadan';
import { surahByNumber } from '@/data/quran';
import { HIJRI_MONTHS } from '@/lib/hijri';
import { PRAYER_META, fmtCountdown, fmtDuration, fmtTime } from '@/lib/prayerTimes';
import { dateKey, ramadanKey, useToday, type Today } from '@/lib/today';
import { useDeedToggle, useRamadanDays } from '@/data/ramadanLog';
import { useRamadanKhatam } from '@/data/ramadanKhatam';
import { useAccount } from '@/server/account';
import { useUnreadCount } from '@/server/unread';
import { useAshraSteps } from '@/store/ashraSteps';
import { useFastsOwed } from '@/store/fastQada';
import { ME, circleProgress, useCircles } from '@/store/circles';
import { useSettings } from '@/store/settings';
import { colors, gradients, phaseColors, radius, space } from '@/theme/tokens';
import { startLoop } from '@/lib/motion';

export default function TodayScreen() {
  const t = useToday();
  const name = useAccount((a) => a.name)?.split(' ')[0];
  const signedIn = !!useAccount((a) => a.userId);
  const unread = useUnreadCount();
  const r = t.ramadan;
  const hour = t.now.getHours();
  const greeting = hour < 5 ? 'Blessed suhoor' : hour < 12 ? 'Sabah al-khayr' : hour < 17 ? 'As-salamu alaykum' : 'Masa’ al-khayr';

  return (
    <Screen>
      {/* Header */}
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <T v="bodySm" color={colors.textMuted}>{greeting}{name ? `, ${name}` : ''}</T>
          <T v="labelMd" color={colors.gold}>
            {r.hijri.day} {HIJRI_MONTHS[r.hijri.month - 1].en} {r.hijri.year} · {t.placeName}
          </T>
        </View>
        <Row gap={8}>
          {signedIn ? (
            <View>
              <IconButton icon="message-text-outline" label={unread ? `Messages, ${unread} unread` : 'Messages'} onPress={() => router.push('/messages')} />
              {unread ? <View style={styles.unread} /> : null}
            </View>
          ) : null}
          <IconButton icon="cog-outline" label="Settings" onPress={() => router.push('/settings')} />
          <Pressable accessibilityRole="button" accessibilityLabel="Your profile" onPress={() => router.push('/profile')}>
            <MyAvatar size={40} />
          </Pressable>
        </Row>
      </Row>

      <Enter>{r.inRamadan ? <RamadanHero t={t} /> : <LockedRamadan t={t} />}</Enter>

      <Enter index={1}><QuickActions /></Enter>

      <Enter index={2}><ThreeTens t={t} /></Enter>

      <Enter index={2}><TogetherKhatam /></Enter>

      <Enter index={3}><KhatamCard t={t} /></Enter>

      <Enter index={4}><PrayerStrip t={t} /></Enter>

      {(r.inRamadan && r.tonight >= 20) ? <Enter index={5}><TonightCard night={r.tonight} /></Enter> : null}

      {r.inRamadan ? <Enter index={5}><TodayDeeds t={t} /></Enter> : <Enter index={5}><GetReady t={t} /></Enter>}

      <LivePill />

      <MeaningSection t={t} />
    </Screen>
  );
}

/* ---------- Hero ---------- */

function RamadanHero({ t }: { t: Today }) {
  const r = t.ramadan;
  const phase = phaseOf(r.day);
  const pc = phaseColor(r.day);
  const [w, setW] = useState(320);
  const left = t.fast.at.getTime() - t.now.getTime();
  return (
    <View style={styles.hero} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <LinearGradient colors={HERO_GRADIENT} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
      <Stars count={22} />
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ gap: 6, flex: 1 }}>
          <Row gap={6}>
            <Pill label={`${phase.meaning} · ${phase.arabic}`} tone={phase.id === 'rahmah' ? 'moon' : phase.id === 'maghfirah' ? 'emerald' : 'gold'} />
            {r.preview ? <Pill label="Preview" tone="neutral" icon="eye-outline" /> : null}
          </Row>
          <T v="labelXs" color={colors.textMuted}>Ramadan {r.year}</T>
          <Row gap={6} style={{ alignItems: 'flex-end' }}>
            <T v="displayHero" color={colors.text} style={{ fontSize: 44, lineHeight: 48 }}>Day {r.day}</T>
            <T v="bodyMd" color={colors.textMuted} style={{ marginBottom: 6 }}>of 30</T>
          </Row>
          <T v="bodySm" color={pc.main}>{phase.title}</T>
        </View>
        <Pressable accessibilityLabel="Open the 30-day journey" onPress={() => router.navigate('/journey')}>
          <Moon day={r.day} size={70} />
        </Pressable>
      </Row>

      <View style={{ alignItems: 'center', marginTop: 4 }}>
        <FastArc progress={t.fastProgress} width={w - space.md * 2} height={86} />
        <View style={{ position: 'absolute', bottom: 0, alignItems: 'center' }}>
          <T v="labelXs" color={colors.textMuted}>{t.fast.label} in</T>
          <T v="monoLg" color={colors.goldBright} style={{ fontSize: 34, lineHeight: 40, fontVariant: ['tabular-nums'] }}>{fmtCountdown(left)}</T>
        </View>
      </View>

      <Row style={{ justifyContent: 'space-between', marginTop: 8 }}>
        <TimeChip icon="weather-sunset-up" label="Suhoor ends" time={fmtTime(t.fast.kind === 'suhoor' && t.now > t.times.maghrib ? t.tomorrow.fajr : t.times.fajr)} active={t.fast.kind === 'suhoor'} />
        <T v="monoSm" color={colors.textFaint}>{fmtDuration(t.times.maghrib.getTime() - t.times.fajr.getTime())} fast</T>
        <TimeChip icon="weather-sunset-down" label="Iftar" time={fmtTime(t.times.maghrib)} active={t.fast.kind === 'iftar'} right />
      </Row>

      <SunnahTicker kind={t.fast.kind} />
      {r.preview ? <GhostButton label="Leave the preview" icon="close" onPress={() => useSettings.getState().set({ previewDay: null })} style={{ marginTop: 10 }} /> : null}
    </View>
  );
}

function TimeChip({ icon, label, time, active, right }: { icon: IconName; label: string; time: string; active: boolean; right?: boolean }) {
  return (
    <View style={{ alignItems: right ? 'flex-end' : 'flex-start' }}>
      <Row gap={4}>
        <Icon name={icon} size={14} color={active ? colors.goldBright : colors.textMuted} />
        <T v="labelXs" color={active ? colors.goldBright : colors.textMuted}>{label}</T>
      </Row>
      <T v="monoSm" color={colors.text} style={{ fontSize: 15, lineHeight: 20 }}>{time}</T>
    </View>
  );
}

/** Rotates through the Sunnah of suhoor / iftar under the countdown. */
function SunnahTicker({ kind }: { kind: 'suhoor' | 'iftar' }) {
  const items = SUNNAH_OF_FASTING.filter((s) => s.when === kind || s.when === 'day');
  const [i, setI] = useState(0);
  const a = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const id = setInterval(() => {
      Animated.timing(a, { toValue: 0, duration: 250, useNativeDriver: true, easing: Easing.in(Easing.quad) }).start(() => {
        setI((n) => n + 1);
        Animated.timing(a, { toValue: 1, duration: 350, useNativeDriver: true, easing: Easing.out(Easing.quad) }).start();
      });
    }, 6000);
    return () => clearInterval(id);
  }, [a]);
  const s = items[i % items.length];
  return (
    <Animated.View style={[styles.ticker, { opacity: a }]}>
      <Icon name="lightbulb-on-outline" size={14} color={colors.gold} />
      <T v="bodySm" color={colors.textMuted} style={{ flex: 1 }} numberOfLines={2}>
        {s.text} <T v="bodySm" color={colors.textFaint}>({s.source})</T>
      </T>
    </Animated.View>
  );
}

const HERO_GRADIENT = gradients.hero;

const pad = (n: number) => String(n).padStart(2, '0');

/** Before Ramadan: the Ramadan home itself, blurred and locked, with the countdown on top. */
function LockedRamadan({ t }: { t: Today }) {
  const r = t.ramadan;
  const set = useSettings((s) => s.set);
  const target = useRef<ComponentRef<typeof View>>(null);
  // What the first day will look like, drawn behind the blur.
  const peek: Today = { ...t, ramadan: { ...r, inRamadan: true, day: 1, tonight: 1, preview: false } };
  const ms = Math.max(0, r.start.getTime() - t.now.getTime());
  const days = Math.floor(ms / 86400000);
  const hms = `${pad(Math.floor(ms / 3600000) % 24)}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}`;
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 1, duration: 1800, useNativeDriver: true }), Animated.timing(glow, { toValue: 0, duration: 1800, useNativeDriver: true })]));
    startLoop(loop);
    return () => loop.stop();
  }, [glow]);

  return (
    <View style={styles.locked}>
      <BlurTargetView ref={target} pointerEvents="none">
        <RamadanHero t={peek} />
      </BlurTargetView>
      <BlurView blurTarget={target} intensity={Platform.OS === 'ios' ? 26 : 32} tint="dark" blurMethod="dimezisBlurViewSdk31Plus" style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(26,15,46,0.5)', 'rgba(60,28,90,0.2)', 'rgba(18,10,31,0.72)']} style={StyleSheet.absoluteFill} pointerEvents="none" />
      {/* Lanterns hung for the coming month, in front of the blur. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 22 }}>
        <Lantern cord={30} size={30} delay={200} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 66 }}>
        <Lantern cord={62} size={22} delay={500} tint={colors.rose} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 28 }}>
        <Lantern cord={46} size={28} delay={350} />
      </View>

      <View style={styles.lockOverlay}>
        <View style={{ alignItems: 'center', justifyContent: 'center', width: 84, height: 84, marginBottom: 2 }}>
          <Animated.View style={[styles.lockGlow, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.4] }), transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]} />
          <View style={styles.lockBadge}>
            <Icon name="lock" size={26} color={colors.onGold} />
          </View>
        </View>
        <T v="labelXs" color={colors.goldBright}>Ramadan {r.year} AH · waiting for the moon</T>
        <Row gap={8} style={{ alignItems: 'flex-end' }}>
          <T v="monoLg" color={colors.text} style={{ fontSize: 56, lineHeight: 60 }}>{days}</T>
          <T v="headlineMd" color={colors.textMuted} style={{ marginBottom: 8 }}>{days === 1 ? 'day left' : 'days left'}</T>
        </Row>
        <View style={styles.clock}>
          <Icon name="timer-sand" size={14} color={colors.goldBright} />
          <T v="monoSm" color={colors.goldBright} style={{ fontSize: 15, lineHeight: 20, fontVariant: ['tabular-nums'] }}>{hms}</T>
        </View>
        <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>
          Expected {r.start.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, depending on the moon.
        </T>
        <GhostButton label="Peek at a Ramadan day" icon="eye-outline" tone="gold" onPress={() => set({ previewDay: 1 })} />
      </View>
    </View>
  );
}

/** What to do in the weeks before Ramadan. */
function GetReady({ t }: { t: Today }) {
  const owed = useFastsOwed();
  const weeks = Math.floor(t.ramadan.daysUntil / 7);
  const items = [
    { icon: 'calendar-check-outline' as const, color: '#FDBA74', text: owed.left ? `Make up your ${owed.left} missed fast${owed.left === 1 ? '' : 's'}` : 'Make up missed fasts', href: '/fasting' as const },
    { icon: 'book-open-page-variant' as const, color: '#7DD3FC', text: 'Read a few pages of Quran a day now', href: '/quran' as const },
    { icon: 'account-group-outline' as const, color: '#6EE7B7', text: 'Plan a together khatam', href: '/family' as const },
    { icon: 'alarm' as const, color: '#C4B5FD', text: 'Set your suhoor alarm', href: '/tahajjud?tab=alarms' as Href },
    { icon: 'help-circle-outline' as const, color: '#F7A1C4', text: 'Does this break my fast? Learn the rulings', href: '/fasting-faq' as Href },
  ];
  return (
    <View style={{ gap: 10 }}>
      <SectionHeader title="Get ready" subtitle={weeks ? `${weeks} week${weeks === 1 ? '' : 's'} to prepare` : 'Almost here'} />
      <Card style={{ gap: 2, paddingVertical: 6 }}>
        {items.map((x) => (
          <Pressable key={x.text} accessibilityRole="button" onPress={() => router.push(x.href)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, opacity: pressed ? 0.6 : 1 })}>
            <View style={[styles.readyIcon, { backgroundColor: `${x.color}26` }]}>
              <Icon name={x.icon} size={18} color={x.color} />
            </View>
            <T v="bodyMd" style={{ flex: 1 }}>{x.text}</T>
            <Icon name="chevron-right" size={18} color={colors.textFaint} />
          </Pressable>
        ))}
      </Card>
    </View>
  );
}

/* ---------- Prayers ---------- */

function PrayerStrip({ t }: { t: Today }) {
  const { history, setOn } = usePrayers();
  const day = dateKey(t.now);
  const log = history[day] ?? [];
  return (
    <Card style={{ paddingVertical: 12, gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="labelXs" color={colors.textMuted}>Next · {t.next.name} in {fmtDuration(t.next.at.getTime() - t.now.getTime())}</T>
        <Pressable onPress={() => router.push('/prayer')} hitSlop={8}>
          <T v="labelMd" color={colors.gold}>All times ›</T>
        </Pressable>
      </Row>
      <Row style={{ justifyContent: 'space-between' }}>
        {PRAYER_META.map((p) => {
          const done = log.includes(p.id);
          const due = t.times[p.id] <= t.now;
          const isNext = t.next.id === p.id;
          const isNow = t.current === p.id;
          const c = done ? colors.emeraldBright : isNow ? colors.goldBright : isNext ? colors.text : colors.textMuted;
          return (
            <Pressable
              key={p.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done, disabled: !due }}
              accessibilityLabel={`${p.name} ${fmtTime(t.times[p.id])}${due ? ', tap to mark prayed' : ''}`}
              disabled={!due}
              onPress={() => setOn(day, done ? log.filter((x) => x !== p.id) : [...log, p.id])}
              style={({ pressed }) => [styles.prayer, isNow && { borderColor: colors.goldStroke, backgroundColor: colors.goldSoft }, done && { borderColor: colors.emeraldStroke, backgroundColor: colors.emeraldSoft }, pressed && { opacity: 0.7 }]}
            >
              <Icon name={done ? 'check-circle' : p.icon} size={18} color={c} />
              <T v="labelMd" color={c} style={{ fontSize: 12 }}>{p.name}</T>
              <T v="monoSm" color={colors.textMuted} style={{ fontSize: 10.5 }}>{fmtTime(t.times[p.id]).replace(' AM', 'a').replace(' PM', 'p')}</T>
            </Pressable>
          );
        })}
      </Row>
    </Card>
  );
}

/* ---------- Tonight ---------- */

function TonightCard({ night }: { night: number }) {
  const odd = isOddNight(night);
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(glow, { toValue: 1, duration: 2200, useNativeDriver: true }), Animated.timing(glow, { toValue: 0, duration: 2200, useNativeDriver: true })]));
    startLoop(loop);
    return () => loop.stop();
  }, [glow]);
  if (night > 30) return null;
  return (
    <Pressable onPress={() => router.push('/qadr')} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <View style={[styles.tonight, { borderColor: odd ? colors.goldStroke : colors.moonStroke }]}>
        <LinearGradient colors={odd ? ['#5E3A10', '#2E1A44', '#1A0F2E'] : ['#3E2670', '#1A0F2E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Stars count={odd ? 18 : 8} />
        <Animated.View pointerEvents="none" style={[styles.tonightGlow, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [odd ? 0.25 : 0.08, odd ? 0.55 : 0.18] }) }]} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Pill label={odd ? 'Odd night · seek Laylat al-Qadr' : 'Last ten nights'} tone={odd ? 'gold' : 'moon'} icon="star-four-points" />
          <T v="labelMd" color={colors.textMuted}>Night {night}</T>
        </Row>
        <T v="headlineLg" color={odd ? colors.goldBright : colors.text}>{odd ? `Tonight could be the Night of Decree` : `Night ${night}`}</T>
        <T v="bodySm" color={colors.textMuted}>
          {odd ? 'Better than a thousand months. Pray qiyam, read Quran, give sadaqah and repeat the dua of Aisha (ra).' : 'Keep striving every night. The Prophet ﷺ would wake his family and stay up for prayer.'}
        </T>
        <View style={styles.duaBox}>
          <T v="arabic" color={colors.goldBright} style={{ textAlign: 'center', fontSize: 20, lineHeight: 38 }}>{QADR_DUA.ar}</T>
          <T v="quote" color={colors.text} style={{ textAlign: 'center', fontSize: 13 }}>{QADR_DUA.en}</T>
        </View>
        <T v="labelMd" color={colors.gold}>Plan tonight ›</T>
      </View>
    </Pressable>
  );
}

/* ---------- Deeds ---------- */

function TodayDeeds({ t }: { t: Today }) {
  const r = t.ramadan;
  const days = useRamadanDays(r);
  const toggle = useDeedToggle(r);
  const list = deedsFor(r.day);
  // Night prayers belong to the night that is coming, everything else to today's fast.
  const dayOf = (id: DeedId) => days[(id === 'taraweeh' || id === 'qiyam' ? Math.min(30, r.tonight) : r.day) - 1];
  const done = list.filter((d) => dayOf(d.id).deeds[d.id]).length;
  return (
    <View style={{ gap: 10 }}>
      <SectionHeader
        title="Today’s deeds"
        subtitle={`${done} of ${list.length} done`}
        right={
          <Pressable onPress={() => router.push({ pathname: '/day/[n]', params: { n: String(r.day) } })} hitSlop={8}>
            <T v="labelMd" color={colors.gold}>Day {r.day} ›</T>
          </Pressable>
        }
      />
      <ProgressBar value={done / list.length} tone="mixed" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {list.map((d) => {
          const on = !!dayOf(d.id).deeds[d.id];
          return (
            <Pressable
              key={d.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => toggle(dayOf(d.id), d.id)}
              style={({ pressed }) => [styles.deed, on && { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldStroke }, pressed && { transform: [{ scale: 0.96 }] }]}
            >
              <Icon name={on ? 'check-circle' : d.icon} size={16} color={on ? colors.emeraldBright : colors.textMuted} />
              <T v="labelMd" color={on ? colors.emeraldBright : colors.text}>{d.id === 'taraweeh' ? 'Taraweeh tonight' : d.label}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- Quick actions ---------- */

const ACTIONS: { icon: IconName; label: string; href: Href; colors: [string, string] }[] = [
  { icon: 'food-off-outline', label: 'Fasting', href: '/fasting', colors: ['#FFC14D', '#D9671E'] },
  { icon: 'weather-night', label: 'Taraweeh', href: '/taraweeh', colors: ['#9F7AEA', '#5B2BB5'] },
  { icon: 'star-crescent', label: '3 Ashras', href: '/ashra', colors: ['#F7A440', '#B0235F'] },
  { icon: 'hand-coin-outline', label: 'Giving', href: '/giving', colors: ['#3FD9A0', '#0B7A5A'] },
  { icon: 'alarm', label: 'Suhoor', href: '/tahajjud?tab=alarms' as Href, colors: ['#FF9A6B', '#C2410C'] },
  { icon: 'hands-pray', label: 'Duas', href: '/duas', colors: ['#F78FC0', '#A21C6B'] },
  { icon: 'compass-outline', label: 'Qibla', href: '/qibla', colors: ['#3CCFD6', '#0F6E80'] },
  { icon: 'calendar-month-outline', label: 'Calendar', href: '/calendar', colors: ['#C4A3FF', '#7438D6'] },
];

function QuickActions() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
      {ACTIONS.map((a) => (
        <Pressable key={a.label} accessibilityRole="button" accessibilityLabel={a.label} onPress={() => router.push(a.href)} style={({ pressed }) => [{ width: '25%', alignItems: 'center', gap: 6 }, pressed && { transform: [{ scale: 0.92 }] }]}>
          <LinearGradient colors={a.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.actionTile, { shadowColor: a.colors[0] }]}>
            {/* a soft shine across the top, like glazed tile */}
            <LinearGradient colors={['rgba(255,255,255,0.38)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 0.6 }} style={styles.actionShine} />
            <Icon name={a.icon} size={25} color="#FFFFFF" />
          </LinearGradient>
          <T v="labelMd" style={{ fontSize: 12 }}>{a.label}</T>
        </Pressable>
      ))}
    </View>
  );
}

/* ---------- The three tens ---------- */

/** In Ramadan: this ten, today's step and its dua. Before: the month in three tens. */
function ThreeTens({ t }: { t: Today }) {
  const r = t.ramadan;
  const key = ramadanKey(r);
  const steps = useAshraSteps();
  if (!r.inRamadan) {
    return (
      <Pressable accessibilityRole="button" onPress={() => router.push('/ashra')} style={({ pressed }) => [styles.tens, pressed && { opacity: 0.9 }]}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="headlineSm">Ramadan in three tens</T>
          <T v="labelMd" color={colors.gold}>Open ›</T>
        </Row>
        <Row gap={8}>
          {PHASES.map((p) => (
            <View key={p.id} style={[styles.tenCol, { borderColor: phaseColors[p.id].main + '55', backgroundColor: phaseColors[p.id].soft }]}>
              <T v="arabic" color={phaseColors[p.id].main} style={{ fontSize: 19, lineHeight: 32 }}>{p.arabic}</T>
              <T v="labelMd" style={{ fontSize: 12 }}>{p.meaning}</T>
              <T v="monoSm" color={colors.textFaint} style={{ fontSize: 10 }}>{p.days[0]}–{p.days[1]}</T>
            </View>
          ))}
        </Row>
        <T v="bodySm" color={colors.textMuted}>Duas, dhikr and one small step for every day of each ten.</T>
      </Pressable>
    );
  }
  const phase = phaseOf(r.day);
  const pc = phaseColors[phase.id];
  const { ashra, index, action } = actionOf(r.day);
  const k = `${key}-${r.day}`;
  const ok = !!steps.done[k];
  const dua = ashra.duas[0];
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/ashra', params: { ten: phase.id } })} style={({ pressed }) => [styles.tens, { borderColor: pc.main + '66' }, pressed && { opacity: 0.9 }]}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill label={`${phase.title} · day ${index + 1} of 10`} tone={phase.id === 'rahmah' ? 'moon' : phase.id === 'maghfirah' ? 'emerald' : 'gold'} />
        <T v="arabic" color={pc.main} style={{ fontSize: 18, lineHeight: 30 }}>{phase.arabic}</T>
      </Row>
      <Row gap={4}>
        {ashra.days.map((_, i) => {
          const d = r.day - index + i;
          return <View key={i} style={[styles.tenSeg, { backgroundColor: steps.done[`${key}-${d}`] ? pc.main : i === index ? pc.main + '55' : 'rgba(255,255,255,0.12)' }]} />;
        })}
      </Row>
      <Row gap={12} style={{ alignItems: 'flex-start' }}>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: ok }} accessibilityLabel={`Today's step: ${action.title}`} hitSlop={8} onPress={() => steps.toggle(k)} style={[styles.tenCheck, { borderColor: pc.main }, ok && { backgroundColor: colors.emeraldBright, borderColor: colors.emeraldBright }]}>
          {ok ? <Icon name="check" size={18} color={colors.onGold} /> : <Icon name={action.icon} size={16} color={pc.main} />}
        </Pressable>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="labelXs" color={colors.textMuted}>Today’s step</T>
          <T v="headlineSm" style={ok ? { textDecorationLine: 'line-through', opacity: 0.7 } : undefined}>{action.title}</T>
          <T v="bodySm" color={colors.textMuted} numberOfLines={2}>{action.detail}</T>
        </View>
      </Row>
      <View style={styles.duaBox}>
        <T v="arabic" color={pc.main} style={{ textAlign: 'center', fontSize: 19, lineHeight: 36 }} numberOfLines={2}>{dua.ar}</T>
        <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }} numberOfLines={2}>{dua.en} <T v="bodySm" color={colors.textFaint}>({dua.source})</T></T>
      </View>
      <T v="labelMd" color={pc.main}>Duas and dhikr of this ten ›</T>
    </Pressable>
  );
}

/* ---------- Together khatam ---------- */

function TogetherKhatam() {
  const c = useCircles((s) => s.circles[0]);
  const count = useCircles((s) => s.circles.length);
  if (!c) {
    return (
      <Pressable accessibilityRole="button" onPress={() => router.push('/circle/new')} style={({ pressed }) => [styles.together, pressed && { opacity: 0.9 }]}>
        <LinearGradient colors={gradients.together} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Pill label="Together khatam" tone="emerald" icon="account-group" />
          <T v="labelMd" color={colors.emeraldBright}>30 juz</T>
        </Row>
        <T v="headlineMd">Finish the Quran together</T>
        <T v="bodySm" color={colors.text} style={{ opacity: 0.8 }}>Share out the 30 juz with your family. Everyone reads their part, and you finish one khatam together.</T>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {Array.from({ length: 30 }, (_, i) => <View key={i} style={[styles.juzCell, { backgroundColor: i % 7 === 0 ? colors.emeraldBright : 'rgba(255,255,255,0.14)' }]} />)}
        </View>
        <Row gap={6}>
          <Icon name="plus-circle" size={18} color={colors.emeraldBright} />
          <T v="labelMd" color={colors.emeraldBright}>Start one</T>
        </Row>
      </Pressable>
    );
  }
  const p = circleProgress(c);
  const mine = c.juz.map((j, i) => ({ ...j, n: i + 1 })).filter((j) => j.by === ME && !j.done);
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/circle/[id]', params: { id: c.id } })} style={({ pressed }) => [styles.together, pressed && { opacity: 0.9 }]}>
      <LinearGradient colors={gradients.together} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill label={c.khatams ? `Together · ${c.khatams}× complete` : 'Together khatam'} tone="emerald" icon="account-group" />
        {count > 1 ? (
          <Pressable hitSlop={8} onPress={() => router.push('/family')}>
            <T v="labelMd" color={colors.emeraldBright}>All {count} ›</T>
          </Pressable>
        ) : <T v="labelMd" color={colors.textMuted}>before night {c.finishBy}</T>}
      </Row>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <T v="headlineMd" style={{ flex: 1 }} numberOfLines={1}>{c.name}</T>
        <T v="monoLg" color={colors.emeraldBright} style={{ fontSize: 24 }}>{Math.round(p * 100)}%</T>
      </Row>
      <View style={{ flexDirection: 'row', gap: 3 }}>
        {c.juz.map((j, i) => (
          <View key={i} style={[styles.juzCell, { backgroundColor: j.done ? colors.emeraldBright : j.by === ME ? colors.goldBright : j.by ? 'rgba(255,213,107,0.35)' : 'rgba(255,255,255,0.14)' }]} />
        ))}
      </View>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row gap={0}>
          {c.members.slice(0, 5).map((m) => (
            <View key={m.id} style={{ marginRight: -8 }}>
              <Avatar name={m.name} size={26} ring={m.color} />
            </View>
          ))}
        </Row>
        <T v="labelMd" color={mine.length ? colors.goldBright : colors.text}>
          {mine.length ? `Your turn: Juz ${mine.map((j) => j.n).slice(0, 3).join(', ')}` : `${c.juz.filter((j) => j.done).length} of 30 juz read`}
        </T>
      </Row>
    </Pressable>
  );
}

/* ---------- Khatam ---------- */

function KhatamCard({ t }: { t: Today }) {
  const k = useRamadanKhatam(t.ramadan);
  const s = k.st;
  const title = k.allDone ? 'Khatam complete' : s?.done ? 'Ready for the next round' : s ? `Juz ${s.juz} · page ${s.page}` : 'Plan your khatam';
  const line = k.allDone
    ? 'Alhamdulillah. May Allah accept it.'
    : !s
      ? 'Finish the Quran by a night you choose'
      : s.leftToday
        ? `${s.leftToday} pages left today · about ${k.minutesLeft} min`
        : 'Today’s portion done, alhamdulillah';
  return (
    <Card variant="gold" onPress={() => router.navigate('/quran')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Ring size={84} stroke={8} value={k.progress}>
        <T v="monoSm" color={colors.goldBright} style={{ fontSize: 16 }}>{Math.round(k.progress * 100)}%</T>
      </Ring>
      <View style={{ flex: 1, gap: 3 }}>
        <T v="labelXs" color={colors.gold}>My khatam{k.goal > 1 ? ` · ${k.finished} of ${k.goal} done` : ''}</T>
        <T v="headlineMd">{title}</T>
        <T v="bodySm" color={colors.textMuted}>{line}</T>
      </View>
      <Icon name="chevron-right" size={22} color={colors.gold} />
    </Card>
  );
}

/* ---------- What today means ---------- */

function MeaningSection({ t }: { t: Today }) {
  const r = t.ramadan;
  const day = r.inRamadan ? r.day : 1;
  const theme = themeOf(day);
  const dua = duaOfDay(day);
  const notes = [...(SIGNIFICANCE[day] ?? []), ...(r.inRamadan && r.tonight >= 21 && r.tonight <= 30 && isOddNight(r.tonight) ? LAST_TEN_NIGHT.slice(0, 1) : [])];
  const surah = surahByNumber(theme.ref[0]);
  return (
    <View style={{ gap: 10 }}>
      <SectionHeader title={r.inRamadan ? `Day ${day}: ${theme.theme}` : 'Ramadan reflection'} subtitle="Ayah, deed and dua for today" />
      <Card variant="moon" onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(theme.ref[0]), ayah: String(theme.ref[1]) } })}>
        <T v="quote" color={colors.text} style={{ fontSize: 17, lineHeight: 26 }}>“{theme.ayah}”</T>
        <T v="labelMd" color={colors.moon}>{surah.name} {theme.ref[0]}:{theme.ref[1]}</T>
        <Row gap={8} style={styles.deedOfDay}>
          <Icon name="seed-outline" size={16} color={colors.emeraldBright} />
          <T v="bodySm" color={colors.text} style={{ flex: 1 }}>{theme.deed}</T>
        </Row>
      </Card>

      {notes.map((n) => (
        <Card key={n.title} variant={n.kind === 'event' ? 'raised' : n.kind === 'night' ? 'gold' : 'emerald'} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={[styles.noteIcon, { backgroundColor: n.kind === 'event' ? colors.moonSoft : n.kind === 'night' ? colors.goldSoft : colors.emeraldSoft }]}>
            <Icon name={n.icon} size={20} color={n.kind === 'event' ? colors.moon : n.kind === 'night' ? colors.gold : colors.emeraldBright} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <T v="labelXs" color={colors.textMuted}>{n.kind === 'event' ? 'On this day in history' : n.kind === 'night' ? 'Tonight' : 'Sunnah'}</T>
            <T v="headlineSm">{n.title}</T>
            <T v="bodySm" color={colors.textMuted}>{n.detail}</T>
            {n.source ? <T v="labelMd" color={colors.gold} style={{ fontSize: 11 }}>{n.source}</T> : null}
          </View>
        </Card>
      ))}

      <Card onPress={() => router.push('/duas')}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pill label="Dua of the day" tone="gold" icon="hands-pray" />
          <T v="labelMd" color={colors.textMuted}>{dua.source}</T>
        </Row>
        <T v="arabic" color={colors.goldBright} style={{ textAlign: 'right' }}>{dua.ar}</T>
        <T v="bodySm" color={colors.textMuted}>{dua.en}</T>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.goldStroke, padding: space.md, gap: 4 },
  ticker: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.glassStroke },
  prayer: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 8, marginHorizontal: 2, borderRadius: radius.md, borderWidth: 1, borderColor: 'transparent' },
  tonight: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, padding: space.md, gap: 10 },
  tonightGlow: { position: 'absolute', top: -80, right: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.gold },
  duaBox: { backgroundColor: 'rgba(14,7,26,0.55)', borderRadius: radius.lg, padding: 12, gap: 4, borderWidth: 1, borderColor: colors.glassStroke },
  deed: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 },
  actionTile: { width: 60, height: 60, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', shadowOpacity: 0.45, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 6 },
  actionShine: { position: 'absolute', top: 0, left: 0, right: 0, height: 32, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  locked: { borderRadius: radius.xl, overflow: 'hidden' },
  lockOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 6, padding: space.md },
  lockBadge: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.goldBright, alignItems: 'center', justifyContent: 'center' },
  lockGlow: { position: 'absolute', width: 84, height: 84, borderRadius: 42, backgroundColor: colors.gold },
  clock: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.goldStroke },
  readyIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tens: { borderRadius: radius.xl, padding: space.md, gap: 10, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass2 },
  tenCol: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.lg, borderWidth: 1 },
  tenSeg: { flex: 1, height: 6, borderRadius: 3 },
  tenCheck: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  together: { borderRadius: radius.xl, overflow: 'hidden', padding: space.md, gap: 10, borderWidth: 1, borderColor: colors.emeraldStroke },
  juzCell: { flex: 1, height: 10, borderRadius: 3 },
  unread: { position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ember, borderWidth: 2, borderColor: colors.background },
  deedOfDay: { marginTop: 4, padding: 10, borderRadius: radius.md, backgroundColor: colors.emeraldSoft },
  noteIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
