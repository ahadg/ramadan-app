// Me: who you are, your Ramadan this year at a glance, shortcuts to what you
// owe and keep, streaks, what you share, and the prayer analytics (Tariq+).
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { type Href } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { AppHeader, Card, IconButton, GhostButton, GoldButton, Icon, type IconName, Inset, Pill, ProgressBar, Row, Screen, Stat, T } from '@/components/ui';
import { PRAYERS } from '@/data/mock';
import { useAnalytics } from '@/data/useAnalytics';
import { useSocial, type ShareKey } from '@/data/social';
import { useMyStreaks } from '@/data/useMyStreaks';
import { useOnboarding } from '@/data/onboarding';
import { useTestMode } from '@/data/testMode';
import { MyAvatar } from '@/components/Avatar';
import { pickAndUploadAvatar } from '@/lib/avatarPicker';
import { Flame, StreakBar } from '@/components/Streaks';
import { useEntitlement } from '@/premium/entitlement';
import { LockedSection, openPaywall } from '@/premium/PremiumGate';
import { useAccount } from '@/server/account';
import { useRamadanDays } from '@/data/ramadanLog';
import { useRamadanKhatam } from '@/data/ramadanKhatam';
import { useQada } from '@/data/qada';
import { useToday } from '@/lib/today';
import { useCircles } from '@/store/circles';
import { useFastsOwed } from '@/store/fastQada';
import { colors, radius, space } from '@/theme/tokens';

const SHARE_OPTIONS: { key: ShareKey; label: string; icon: IconName; color: string }[] = [
  { key: 'prayer', label: 'Prayer streak', icon: 'mosque', color: '#F5C869' },
  { key: 'tahajjud', label: 'Tahajjud streak', icon: 'moon-waning-crescent', color: '#A78BFA' },
  { key: 'tasbih', label: 'Tasbih count & streak', icon: 'fingerprint', color: '#4EDEA3' },
  { key: 'quran', label: 'Quran progress', icon: 'book-open-page-variant', color: '#60A5FA' },
  { key: 'distance', label: 'Approximate distance', icon: 'map-marker-outline', color: '#2DD4BF' },
];

/** Who is signed in, with their picture. Signing out goes back to the sign-in screen. */
function AccountCard() {
  const { userId, name, method, plus, avatarUrl, removeAvatar } = useAccount();
  const [busy, setBusy] = useState(false);
  const fail = (e: unknown) => Alert.alert('Could not update your picture', e instanceof Error ? e.message : String(e));
  const changePhoto = async () => {
    setBusy(true);
    try {
      await pickAndUploadAvatar();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  const resetPhoto = () =>
    Alert.alert('Remove your picture?', 'You will get your default pattern back.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeAvatar().catch(fail) },
    ]);
  return (
    <View style={styles.hero}>
      <LinearGradient colors={['#4A2F8F', '#26307A', '#0F5C63']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Pressable accessibilityRole="button" accessibilityLabel="Change profile picture" onPress={userId ? changePhoto : undefined} disabled={busy || !userId}>
        <MyAvatar size={92} />
        {userId ? (
          <View style={styles.camera}>
            {busy ? <ActivityIndicator size="small" color={colors.onGold} /> : <Icon name="camera" size={15} color={colors.onGold} />}
          </View>
        ) : null}
      </Pressable>
      <T v="headlineLg" numberOfLines={1} style={{ textAlign: 'center' }}>{userId ? (name ?? 'Signed in') : 'Welcome to Noor'}</T>
      <Row gap={6}>
        {method === 'test' ? <Pill label="Test account" tone="emerald" icon="flask-outline" /> : null}
        {!userId ? <Pill label="Guest" tone="neutral" icon="account-outline" /> : null}
        {plus === null ? null : <Pill label={plus ? 'Tariq+' : 'Free'} tone={plus ? 'gold' : 'neutral'} />}
      </Row>
      {userId ? (
        <Row gap={8}>
          <GhostButton label={avatarUrl ? 'Change picture' : 'Add a picture'} icon="image-outline" tone="gold" onPress={changePhoto} />
          {avatarUrl ? <GhostButton label="Use default" icon="star-four-points-outline" onPress={resetPhoto} /> : null}
        </Row>
      ) : (
        <>
          <T v="bodySm" color={colors.text} style={{ textAlign: 'center', opacity: 0.8 }}>Sign in to back up your Ramadan and keep streaks with friends.</T>
          <GoldButton label="Sign in or create an account" icon="login" onPress={() => useOnboarding.setState({ guest: false })} />
        </>
      )}
    </View>
  );
}

/** This Ramadan in four numbers. */
function MyRamadan() {
  const t = useToday(60000);
  const r = t.ramadan;
  const days = useRamadanDays(r);
  const k = useRamadanKhatam(r);
  const upTo = r.inRamadan ? r.day : 0;
  const fasts = days.filter((d) => d.deeds.fast).length;
  const taraweeh = days.filter((d) => d.deeds.taraweeh).length;
  const prayers = days.slice(0, upTo).reduce((n, d) => n + d.prayers.length, 0);
  const tiles: { icon: IconName; label: string; value: string; caption: string; colors: [string, string] }[] = [
    { icon: 'food-off-outline', label: 'Fasts kept', value: String(fasts), caption: 'of 30', colors: ['#F7B733', '#B45309'] },
    { icon: 'weather-night', label: 'Taraweeh', value: String(taraweeh), caption: 'nights', colors: ['#818CF8', '#4338CA'] },
    { icon: 'book-open-page-variant', label: 'Khatam', value: `${Math.round(k.progress * 100)}%`, caption: k.goal > 1 ? `${k.finished} of ${k.goal} done` : 'of the Quran', colors: ['#22D3EE', '#0E7490'] },
    { icon: 'mosque', label: 'Prayers', value: String(prayers), caption: upTo ? `of ${upTo * 5}` : 'five a day', colors: ['#34D399', '#047857'] },
  ];
  return (
    <View style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="headlineMd">My Ramadan {r.year}</T>
        <Pill label={r.inRamadan ? `Day ${r.day}` : `In ${Math.floor(Math.max(0, r.start.getTime() - t.now.getTime()) / 86400000)} days`} tone="gold" icon="moon-waxing-crescent" />
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {tiles.map((x) => (
          <LinearGradient key={x.label} colors={x.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
            <Row gap={6}>
              <Icon name={x.icon} size={16} color="#FFFFFF" />
              <T v="labelXs" color="#FFFFFF">{x.label}</T>
            </Row>
            <T v="monoLg" color="#FFFFFF" style={{ fontSize: 28 }}>{x.value}</T>
            <T v="bodySm" color="rgba(255,255,255,0.8)">{x.caption}</T>
          </LinearGradient>
        ))}
      </View>
      {!r.inRamadan ? <T v="bodySm" color={colors.textMuted}>These fill in as you go through Ramadan.</T> : null}
    </View>
  );
}

/** What you owe and keep, one tap away. */
function Shortcuts() {
  const fasts = useFastsOwed();
  const prayersOwed = useQada((q) => Object.values(q.owed).reduce((a, b) => a + b, 0));
  const circles = useCircles((s) => s.circles.length);
  const items: { icon: IconName; label: string; detail: string; color: string; href: Href }[] = [
    { icon: 'calendar-check-outline', label: 'Fasts to make up', detail: fasts.left ? `${fasts.left} left` : 'None', color: '#FDBA74', href: '/fasting' },
    { icon: 'history', label: 'Missed prayers', detail: prayersOwed ? `${prayersOwed} left` : 'None', color: '#F9A8D4', href: '/qada' },
    { icon: 'account-group', label: 'Together khatam', detail: circles ? `${circles} active` : 'Start one', color: '#6EE7B7', href: '/family' },
    { icon: 'hand-coin-outline', label: 'Giving and zakat', detail: 'Open', color: '#FDE68A', href: '/giving' },
  ];
  return (
    <Card style={{ gap: 0, paddingVertical: 4 }}>
      {items.map((x, i) => (
        <Pressable key={x.label} accessibilityRole="button" onPress={() => router.push(x.href)} style={({ pressed }) => [styles.shortcut, i < items.length - 1 && styles.divider, pressed && { opacity: 0.6 }]}>
          <View style={[styles.shortcutIcon, { backgroundColor: `${x.color}26` }]}>
            <Icon name={x.icon} size={18} color={x.color} />
          </View>
          <T v="bodyMd" style={{ flex: 1 }}>{x.label}</T>
          <T v="labelMd" color={colors.textMuted}>{x.detail}</T>
          <Icon name="chevron-right" size={18} color={colors.textFaint} />
        </Pressable>
      ))}
    </Card>
  );
}

export default function Profile() {
  const { status, trialDaysLeft, purchase, reset } = useEntitlement();
  const streaks = useMyStreaks();
  const testMode = useTestMode();
  const { myShares, setShare } = useSocial();
  const { userId, signOut } = useAccount();
  const stats = useAnalytics(30);
  const pct = (v: number | null) => (v == null ? '–' : `${Math.round(v * 1000) / 10}%`);

  return (
    <Screen>
      <AppHeader back subtitle="Me" right={<IconButton icon="cog-outline" label="Settings" onPress={() => router.push('/settings')} />} />

      <AccountCard />

      <MyRamadan />

      <Shortcuts />

      <Card style={{ gap: space.md }}>
        <T v="headlineSm">All year</T>
        <Row gap={10}>
          <Stat label="Prayers" value={stats.prayersTotal.toLocaleString()} caption={`${stats.prayersThisWeek} this week`} icon="clock-check-outline" tone="emerald" />
          <Stat label="Dhikr beads" value={stats.tasbihTotal.toLocaleString()} caption={`${Math.floor(stats.tasbihTotal / 33).toLocaleString()} rounds of 33`} icon="fingerprint" />
        </Row>
      </Card>

      {/* Streaks */}
      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={6}>
            <Flame size={20} />
            <T v="headlineSm">My streaks</T>
          </Row>
          <T v="labelMd" color={colors.textMuted}>{streaks.total} days of light</T>
        </Row>
        <StreakBar />
      </Card>

      {/* Privacy: what others can see */}
      {userId ? <Card style={{ gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={8}>
            <Icon name="eye-settings-outline" size={20} color={colors.gold} />
            <T v="headlineSm">What I share</T>
          </Row>
          <GhostButton label="Preview" icon="account-eye-outline" onPress={() => router.push({ pathname: '/member/[id]', params: { id: 'me' } })} />
        </Row>
        <T v="bodySm" color={colors.textMuted}>Choose what other members see on your profile. Shared to inspire, never to show off.</T>
        {SHARE_OPTIONS.map((o) => (
          <Row key={o.key} gap={12} style={{ paddingVertical: 4 }}>
            <Icon name={o.icon} size={18} color={o.color} />
            <T v="bodyMd" style={{ flex: 1 }}>{o.label}</T>
            <Switch value={myShares[o.key]} onValueChange={(v) => setShare(o.key, v)} trackColor={{ true: colors.emerald, false: '#333' }} />
          </Row>
        ))}
      </Card> : null}

      <Card
        variant={status === 'free' ? 'gold' : 'emerald'}
        onPress={() => openPaywall()}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
      >
        <Icon name="star-four-points" size={22} color={status === 'free' ? colors.gold : colors.emeraldBright} />
        <View style={{ flex: 1 }}>
          <T v="headlineSm">{status === 'free' ? 'Upgrade to Tariq+' : status === 'trial' ? `Tariq+ trial · ${trialDaysLeft}d left` : 'Tariq+ active'}</T>
          <T v="bodySm" color={colors.textMuted}>Suhoor alarms, community, backup and analytics</T>
        </View>
        <Icon name="chevron-right" size={20} color={colors.textFaint} />
      </Card>

      <LockedSection feature="advancedLedger" title="Prayer analytics" description="30-day prayer heatmap, streaks, Quran, Tahajjud and Qada progress from your own log.">
        <Card style={{ gap: space.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="headlineSm">Prayer analytics</T>
            <T v="labelMd" color={colors.textMuted}>Last 30 days</T>
          </Row>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="labelMd" color={colors.textMuted}>Daily prayers</T>
            <T v="labelMd" color={colors.emeraldBright}>{pct(stats.fulfilment)}</T>
          </Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {stats.heat.map((d) => (
              <View
                key={d.key}
                accessibilityLabel={`${d.date.toDateString()}: ${d.prayed} of 5`}
                style={{
                  width: 26,
                  height: 18,
                  borderRadius: 4,
                  borderWidth: d.today ? 1 : 0,
                  borderColor: colors.gold,
                  backgroundColor: d.before
                    ? 'rgba(255,255,255,0.04)'
                    : d.prayed >= 5
                      ? colors.emerald
                      : d.prayed > 0
                        ? `rgba(16,185,129,${0.15 + d.prayed * 0.12})`
                        : 'rgba(255,255,255,0.1)',
                }}
              />
            ))}
          </View>
          <T v="bodySm" color={colors.textMuted}>Green: all five · Faded: some · Grey: none logged{stats.trackedDays < 30 ? ` · Tracking for ${stats.trackedDays + 1} day${stats.trackedDays ? 's' : ''}` : ''}</T>

          <Row gap={10}>
            <Inset style={{ flex: 1, gap: 2 }}>
              <T v="labelXs" color={colors.textMuted}>All-five streak</T>
              <T v="headlineMd">{stats.streak}d</T>
              <T v="bodySm" color={colors.textMuted}>Best {stats.best}d</T>
            </Inset>
            <Inset style={{ flex: 1, gap: 2 }}>
              <T v="labelXs" color={colors.textMuted}>Complete days</T>
              <T v="headlineMd">{stats.fullDays}</T>
              <T v="bodySm" color={colors.textMuted}>of {stats.trackedDays} tracked</T>
            </Inset>
          </Row>

          <View style={{ gap: 6 }}>
            <T v="labelXs" color={colors.textMuted}>Each prayer, days prayed</T>
            {PRAYERS.map((p) => (
              <Row key={p.id} gap={10}>
                <T v="bodySm" style={{ width: 60 }}>{p.name}</T>
                <View style={{ flex: 1 }}>
                  <ProgressBar value={stats.trackedDays ? stats.perPrayer[p.id] / stats.trackedDays : 0} tone="emerald" />
                </View>
                <T v="labelMd" color={colors.textMuted} style={{ width: 44, textAlign: 'right' }}>{stats.perPrayer[p.id]}/{stats.trackedDays}</T>
              </Row>
            ))}
          </View>

          <Row gap={10}>
            <Inset style={{ flex: 1, gap: 2 }}>
              <Icon name="book-open-page-variant" size={16} color="#60A5FA" />
              <T v="headlineSm">{stats.quranDays}d</T>
              <T v="bodySm" color={colors.textMuted}>Quran read{stats.pagesInWindow ? ` · ${stats.pagesInWindow} pages` : ''}</T>
            </Inset>
            <Inset style={{ flex: 1, gap: 2 }}>
              <Icon name="moon-waning-crescent" size={16} color="#A78BFA" />
              <T v="headlineSm">{stats.tahajjudNights}</T>
              <T v="bodySm" color={colors.textMuted}>Tahajjud nights</T>
            </Inset>
            <Inset style={{ flex: 1, gap: 2 }}>
              <Icon name="history" size={16} color={colors.gold} />
              <T v="headlineSm">{stats.qadaMadeUp}</T>
              <T v="bodySm" color={colors.textMuted}>Qada made up{stats.qadaOwed ? ` · ${stats.qadaOwed} left` : ''}</T>
            </Inset>
          </Row>
        </Card>
      </LockedSection>

      <GhostButton label="App settings" icon="cog-outline" onPress={() => router.push('/settings')} />
      {userId ? <GhostButton label="Sign out" icon="logout" onPress={() => signOut()} /> : null}

      {/* TEMPORARY: switch Tariq+ on and off while building paid features. Never in a release build. */}
      {__DEV__ ? (
        <Row gap={12} style={{ padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: status === 'free' ? colors.glassStrokeStrong : colors.gold, backgroundColor: status === 'free' ? colors.glass1 : colors.goldSoft }}>
          <Icon name={status === 'free' ? 'lock' : 'lock-open-variant'} size={22} color={status === 'free' ? colors.textMuted : colors.gold} />
          <View style={{ flex: 1 }}>
            <T v="headlineSm">Tariq+ {status === 'free' ? 'off' : 'on'}</T>
            <T v="bodySm" color={colors.textMuted}>For testing only</T>
          </View>
          <Switch accessibilityLabel="Tariq+ for testing" value={status !== 'free'} onValueChange={(on) => (on ? purchase() : reset())} trackColor={{ true: colors.gold, false: '#333' }} />
        </Row>
      ) : null}
      {/* TEMPORARY: test mode shows buttons that trigger things on demand (e.g. the Tahajjud alarm). Remove before release. */}
      {__DEV__ ? (
        <Row gap={12} style={{ padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: testMode.on ? colors.emeraldBright : colors.glassStrokeStrong, backgroundColor: testMode.on ? 'rgba(16,185,129,0.1)' : colors.glass1 }}>
          <Icon name="flask-outline" size={22} color={testMode.on ? colors.emeraldBright : colors.textMuted} />
          <View style={{ flex: 1 }}>
            <T v="headlineSm">Test mode {testMode.on ? 'on' : 'off'}</T>
            <T v="bodySm" color={colors.textMuted}>Adds test buttons, like ringing the Tahajjud alarm now</T>
          </View>
          <Switch accessibilityLabel="Test mode" value={testMode.on} onValueChange={testMode.set} trackColor={{ true: colors.emerald, false: '#333' }} />
        </Row>
      ) : null}

    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', padding: space.lg, gap: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  camera: { position: 'absolute', right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.surface },
  tile: { width: '47%', flexGrow: 1, borderRadius: radius.lg, padding: 14, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  shortcut: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.glassStroke },
  shortcutIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
