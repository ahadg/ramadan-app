// Together: khatam circles (split the 30 juz), dhikr circles (one shared count),
// circles to discover, and local gatherings (iftar, Taraweeh, odd-night qiyam).
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Card, GhostButton, GoldButton, Icon, type IconName, Pill, ProgressBar, Row, Screen, SectionHeader, T } from '@/components/ui';
import { dhikrById } from '@/data/dhikr';
import { ME, circleProgress, useCircles, type Circle, type Gathering } from '@/store/circles';
import { colors, fonts, radius, space } from '@/theme/tokens';

const GATHER_ICON: Record<Gathering['kind'], IconName> = { iftar: 'silverware-fork-knife', taraweeh: 'mosque', qiyam: 'star-crescent', charity: 'hand-heart-outline' };

export default function Together() {
  const { circles, discover, gatherings, join, toggleGathering } = useCircles();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const totalKhatams = circles.reduce((a, c) => a + c.khatams, 0);
  const juzDone = circles.reduce((a, c) => a + c.juz.filter((j) => j.done).length, 0) + totalKhatams * 30;

  const doJoin = (q: string) => {
    const id = join(q);
    if (id) {
      setCode('');
      setErr('');
      router.push({ pathname: '/circle/[id]', params: { id } });
    } else setErr('No circle with that code. Check it with whoever invited you.');
  };

  return (
    <Screen>
      <T v="headlineLg" style={{ marginTop: 4 }}>Together</T>
      <T v="bodySm" color={colors.textMuted}>“The believers are like one body.” Ramadan is better shared.</T>

      {/* Summary */}
      <View style={styles.hero}>
        <LinearGradient colors={['#0E4A39', '#151A2F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Row style={{ justifyContent: 'space-around' }}>
          <Stat value={String(circles.length)} label="Circles" />
          <Stat value={String(juzDone)} label="Juz read together" />
          <Stat value={String(totalKhatams)} label="Group khatams" />
        </Row>
        <Row gap={8}>
          <GoldButton label="Start a circle" icon="plus" onPress={() => router.push('/circle/new')} style={{ flex: 1 }} />
        </Row>
        <Row gap={8}>
          <View style={styles.codeBox}>
            <Icon name="key-variant" size={16} color={colors.textMuted} />
            <TextInput value={code} onChangeText={(t) => setCode(t.toUpperCase())} placeholder="Invite code" placeholderTextColor={colors.textFaint} autoCapitalize="characters" maxLength={6} style={styles.codeInput} />
          </View>
          <GhostButton label="Join" tone="emerald" onPress={() => doJoin(code)} />
        </Row>
        {err ? <T v="bodySm" color={colors.ember}>{err}</T> : null}
      </View>

      <SectionHeader title="My circles" />
      {circles.map((c) => (
        <CircleCard key={c.id} c={c} />
      ))}

      {discover.length ? (
        <>
          <SectionHeader title="Open circles" subtitle="Join a public circle near you" />
          {discover.map((c) => (
            <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name={c.kind === 'khatam' ? 'book-multiple' : 'fingerprint'} size={24} color={c.kind === 'khatam' ? colors.gold : colors.emeraldBright} />
              <View style={{ flex: 1 }}>
                <T v="headlineSm">{c.name}</T>
                <T v="bodySm" color={colors.textMuted}>{c.members.length} members · {c.kind === 'khatam' ? `${c.juz.filter((j) => j.by).length}/30 juz taken` : `${Math.round(circleProgress(c) * 100)}% of ${c.dhikr!.goal.toLocaleString()}`}</T>
              </View>
              <GhostButton label="Join" tone="gold" onPress={() => doJoin(c.id)} />
            </Card>
          ))}
        </>
      ) : null}

      <SectionHeader title="Gatherings" subtitle="Iftar, Taraweeh and qiyam near you" />
      {gatherings.map((g) => (
        <Card key={g.id} style={{ flexDirection: 'row', gap: 12 }}>
          <View style={styles.gIcon}>
            <Icon name={GATHER_ICON[g.kind]} size={20} color={colors.moon} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="headlineSm">{g.title}</T>
            <T v="bodySm" color={colors.textMuted}>{g.place} · {g.when}</T>
            <T v="bodySm" color={colors.textFaint}>{g.going} going · by {g.host}</T>
          </View>
          <GhostButton label={g.joined ? 'Going' : 'Join'} icon={g.joined ? 'check' : undefined} tone={g.joined ? 'emerald' : 'neutral'} onPress={() => toggleGathering(g.id)} />
        </Card>
      ))}
      <T v="bodySm" color={colors.textFaint}>Circles and gatherings are sample data on this device until the app has a server.</T>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <T v="monoLg" color={colors.emeraldBright}>{value}</T>
      <T v="labelXs" color={colors.textMuted}>{label}</T>
    </View>
  );
}

function CircleCard({ c }: { c: Circle }) {
  const p = circleProgress(c);
  const mine = c.juz.map((j, i) => ({ ...j, n: i + 1 })).filter((j) => j.by === ME && !j.done);
  const khatam = c.kind === 'khatam';
  return (
    <Card variant={khatam ? 'gold' : 'emerald'} onPress={() => router.push({ pathname: '/circle/[id]', params: { id: c.id } })}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill label={khatam ? `Khatam circle${c.khatams ? ` · ${c.khatams}× done` : ''}` : 'Dhikr circle'} tone={khatam ? 'gold' : 'emerald'} icon={khatam ? 'book-multiple' : 'fingerprint'} />
        <T v="labelMd" color={colors.textMuted}>by night {c.finishBy}</T>
      </Row>
      <T v="headlineMd">{c.name}</T>
      {c.intention ? <T v="quote" color={colors.textMuted} numberOfLines={1}>{c.intention}</T> : !khatam ? <T v="bodySm" color={colors.emeraldBright}>{dhikrById(c.dhikr!.id).latin}</T> : null}
      {khatam ? <JuzStrip c={c} /> : <ProgressBar value={p} tone="emerald" height={8} />}
      <Row style={{ justifyContent: 'space-between' }}>
        <Row gap={-8}>
          {c.members.slice(0, 5).map((m) => (
            <View key={m.id} style={{ marginRight: -8 }}>
              <Avatar name={m.name} size={28} ring={m.color} />
            </View>
          ))}
          {c.members.length > 5 ? <T v="labelMd" color={colors.textMuted} style={{ marginLeft: 14 }}>+{c.members.length - 5}</T> : null}
        </Row>
        <T v="monoSm" color={khatam ? colors.gold : colors.emeraldBright}>
          {khatam ? `${c.juz.filter((j) => j.done).length}/30 juz` : `${c.dhikr!.count.toLocaleString()} / ${c.dhikr!.goal.toLocaleString()}`}
        </T>
      </Row>
      {mine.length ? <T v="labelMd" color={colors.goldBright} style={{ fontFamily: fonts.bold }}>Your turn: Juz {mine.map((j) => j.n).join(', ')}</T> : null}
    </Card>
  );
}

/** 30 little cells: read (emerald), taken (gold outline), mine (gold), free. */
function JuzStrip({ c }: { c: Circle }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {c.juz.map((j, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height: 10,
            borderRadius: 3,
            backgroundColor: j.done ? colors.emeraldBright : j.by === ME ? colors.gold : j.by ? colors.goldSoft : 'rgba(221,225,254,0.08)',
            borderWidth: j.by && !j.done && j.by !== ME ? 1 : 0,
            borderColor: colors.goldStroke,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.emeraldStroke, padding: space.md, gap: 12 },
  codeBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, height: 42, borderRadius: radius.md, backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  codeInput: { flex: 1, color: colors.text, fontFamily: fonts.mono, fontSize: 15, letterSpacing: 2 },
  gIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.moonSoft },
});
