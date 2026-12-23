// Family khatam: boards that split the 30 juz between the people at home. They
// live on this phone only; friends on their own phones are in the Together tab.
import { router } from 'expo-router';
import { View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { AppHeader, Card, Enter, GoldButton, Icon, Pill, Row, Screen, T } from '@/components/ui';
import { ME, circleProgress, useCircles, type Circle } from '@/store/circles';
import { colors, fonts } from '@/theme/tokens';

export default function FamilyScreen() {
  const circles = useCircles((s) => s.circles);
  return (
    <Screen>
      <AppHeader back subtitle="Family khatam" />
      {circles.length ? (
        circles.map((c, i) => <Enter key={c.id} index={i}><CircleCard c={c} /></Enter>)
      ) : (
        <Card variant="gold" style={{ alignItems: 'center', gap: 8 }}>
          <Icon name="book-multiple" size={36} color={colors.gold} />
          <T v="headlineMd" style={{ textAlign: 'center' }}>Finish the Quran as a family</T>
          <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>Add everyone’s name, share out the 30 juz and tick each one when it is read.</T>
        </Card>
      )}
      <GoldButton label="Start a family khatam" icon="plus" onPress={() => router.push('/circle/new')} />
    </Screen>
  );
}

function CircleCard({ c }: { c: Circle }) {
  const p = circleProgress(c);
  const mine = c.juz.map((j, i) => ({ ...j, n: i + 1 })).filter((j) => j.by === ME && !j.done);
  return (
    <Card variant="gold" onPress={() => router.push({ pathname: '/circle/[id]', params: { id: c.id } })}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill label={c.khatams ? `${c.khatams}× complete` : 'In progress'} tone={c.khatams ? 'emerald' : 'gold'} icon="book-multiple" />
        <T v="labelMd" color={colors.textMuted}>before night {c.finishBy}</T>
      </Row>
      <T v="headlineMd">{c.name}</T>
      {c.intention ? <T v="quote" color={colors.textMuted} numberOfLines={1}>{c.intention}</T> : null}
      <JuzStrip c={c} />
      <Row style={{ justifyContent: 'space-between' }}>
        <Row gap={-8}>
          {c.members.slice(0, 5).map((m) => (
            <View key={m.id} style={{ marginRight: -8 }}>
              <Avatar name={m.name} size={28} ring={m.color} />
            </View>
          ))}
          {c.members.length > 5 ? <T v="labelMd" color={colors.textMuted} style={{ marginLeft: 14 }}>+{c.members.length - 5}</T> : null}
        </Row>
        <T v="monoSm" color={colors.gold}>{c.juz.filter((j) => j.done).length}/30 juz · {Math.round(p * 100)}%</T>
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
            backgroundColor: j.done ? colors.emeraldBright : j.by === ME ? colors.gold : j.by ? colors.goldSoft : 'rgba(248,239,226,0.08)',
            borderWidth: j.by && !j.done && j.by !== ME ? 1 : 0,
            borderColor: colors.goldStroke,
          }}
        />
      ))}
    </View>
  );
}
