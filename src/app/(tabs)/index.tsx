// Today. The Ramadan home: the moon and day of Ramadan, the fasting arc with
// the iftar/suhoor countdown, today's prayers, tonight (odd nights of the last
// ten), today's deeds, your khatam, and what today means.
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { Stars } from '@/components/Ambient';
import { FastArc } from '@/components/FastArc';
import { Moon } from '@/components/Moon';
import { MyAvatar } from '@/components/Avatar';
import { LivePill } from '@/components/LivePill';
import { Card, Enter, GhostButton, GoldButton, Icon, IconButton, type IconName, Pill, ProgressBar, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { usePrayers } from '@/data/PrayerContext';
import { duaOfDay } from '@/data/duas';
import { LAST_TEN_NIGHT, QADR_DUA, SIGNIFICANCE, SUNNAH_OF_FASTING, deedsFor, isOddNight, phaseColor, phaseOf, themeOf, type DeedId } from '@/data/ramadan';
import { surahByNumber } from '@/data/quran';
import { HIJRI_MONTHS } from '@/lib/hijri';
import { PRAYER_META, fmtCountdown, fmtDuration, fmtTime } from '@/lib/prayerTimes';
import { dateKey, useToday, type Today } from '@/lib/today';
import { useDeedToggle, useRamadanDays } from '@/data/ramadanLog';
import { useRamadanKhatam } from '@/data/ramadanKhatam';
import { useAccount } from '@/server/account';
import { useUnreadCount } from '@/server/unread';
import { useFastsOwed } from '@/store/fastQada';
import { useSettings } from '@/store/settings';
import { colors, radius, space } from '@/theme/tokens';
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

      <Enter>{r.inRamadan ? <RamadanHero t={t} /> : <CountdownHero t={t} />}</Enter>

      <Enter index={1}><PrayerStrip t={t} /></Enter>

      {(r.inRamadan && r.tonight >= 20) ? <Enter index={2}><TonightCard night={r.tonight} /></Enter> : null}

      {r.inRamadan ? <Enter index={2}><TodayDeeds t={t} /></Enter> : null}

      <Enter index={3}><QuickActions /></Enter>

      <Enter index={4}><KhatamCard t={t} /></Enter>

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
      <LinearGradient colors={['#262F68', '#171D45', '#0D1227']} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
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

function CountdownHero({ t }: { t: Today }) {
  const r = t.ramadan;
  const set = useSettings((s) => s.set);
  const owed = useFastsOwed();
  const weeks = Math.floor(r.daysUntil / 7);
  return (
    <View style={styles.hero}>
      <LinearGradient colors={['#262F68', '#171D45', '#0D1227']} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
      <Stars count={22} />
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Pill label={`Ramadan ${r.year} AH`} tone="gold" icon="moon-waxing-crescent" />
          <Row gap={6} style={{ alignItems: 'flex-end', marginTop: 6 }}>
            <T v="monoLg" color={colors.goldBright} style={{ fontSize: 48, lineHeight: 52 }}>{r.daysUntil}</T>
            <T v="bodyMd" color={colors.textMuted} style={{ marginBottom: 8 }}>days to go</T>
          </Row>
          <T v="bodySm" color={colors.textMuted}>
            Expected {r.start.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}, depending on the moon.
          </T>
        </View>
        <Moon day={1} size={64} />
      </Row>
      <View style={{ gap: 8, marginTop: 12 }}>
        <T v="labelXs" color={colors.gold}>Get ready{weeks ? ` · ${weeks} weeks` : ''}</T>
        {[
          { icon: 'calendar-check-outline' as const, text: owed.left ? `Make up your ${owed.left} missed fast${owed.left === 1 ? '' : 's'}` : 'Make up missed fasts before Ramadan', href: '/fasting' as const },
          { icon: 'book-open-page-variant' as const, text: 'Start a few pages of Quran a day now', href: '/quran' as const },
          { icon: 'account-group-outline' as const, text: 'Plan a family khatam', href: '/family' as const },
        ].map((x) => (
          <Pressable key={x.text} accessibilityRole="button" onPress={() => router.push(x.href)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5, opacity: pressed ? 0.6 : 1 })}>
            <Icon name={x.icon} size={18} color={colors.emeraldBright} />
            <T v="bodyMd" style={{ flex: 1 }}>{x.text}</T>
            <Icon name="chevron-right" size={18} color={colors.textFaint} />
          </Pressable>
        ))}
      </View>
      <Row gap={8} style={{ marginTop: 14 }}>
        <GoldButton label="Preview Ramadan" icon="eye-outline" onPress={() => set({ previewDay: 21 })} style={{ flex: 1 }} />
      </Row>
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
        <LinearGradient colors={odd ? ['#4A3A10', '#1E1B33', '#0D1227'] : ['#1F2A5C', '#0D1227']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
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

const ACTIONS: { icon: IconName; label: string; href: Href; color: string }[] = [
  { icon: 'food-off-outline', label: 'Fasting', href: '/fasting', color: '#EEC14A' },
  { icon: 'weather-night', label: 'Taraweeh', href: '/taraweeh', color: '#B8C4FF' },
  { icon: 'star-crescent', label: 'Last ten', href: '/qadr', color: '#FFD56B' },
  { icon: 'hand-coin-outline', label: 'Giving', href: '/giving', color: '#4EDEA3' },
  { icon: 'alarm', label: 'Suhoor', href: '/tahajjud?tab=alarms' as Href, color: '#FDBA74' },
  { icon: 'hands-pray', label: 'Duas', href: '/duas', color: '#F9A8D4' },
  { icon: 'compass-outline', label: 'Qibla', href: '/qibla', color: '#67E8F9' },
  { icon: 'calendar-month-outline', label: 'Calendar', href: '/calendar', color: '#C4B5FD' },
];

function QuickActions() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {ACTIONS.map((a) => (
        <Pressable key={a.label} accessibilityRole="button" onPress={() => router.push(a.href)} style={({ pressed }) => [{ width: '22%', flexGrow: 1 }, pressed && { transform: [{ scale: 0.95 }] }]}>
          <View style={styles.action}>
            <View style={[styles.actionIcon, { backgroundColor: `${a.color}22` }]}>
              <Icon name={a.icon} size={22} color={a.color} />
            </View>
            <T v="labelMd" style={{ fontSize: 12 }}>{a.label}</T>
          </View>
        </Pressable>
      ))}
    </View>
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
  duaBox: { backgroundColor: 'rgba(8,13,33,0.55)', borderRadius: radius.lg, padding: 12, gap: 4, borderWidth: 1, borderColor: colors.glassStroke },
  deed: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 },
  action: { alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: radius.lg, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  actionIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  unread: { position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.ember, borderWidth: 2, borderColor: colors.background },
  deedOfDay: { marginTop: 4, padding: 10, borderRadius: radius.md, backgroundColor: colors.emeraldSoft },
  noteIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
