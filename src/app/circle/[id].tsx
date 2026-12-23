// One family khatam board: give each juz to someone, tick it when it is read.
// When all 30 are read the khatam is counted and a new round opens.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, TextInput, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { AppHeader, Card, Chip, GhostButton, GoldButton, Icon, IconButton, Pill, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { JUZ, SURAHS } from '@/data/quran';
import { ME, circleProgress, memberOf, useCircles } from '@/store/circles';
import { colors, fonts, radius } from '@/theme/tokens';

const KHATAM_DUA = {
  ar: 'اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ، وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً',
  en: 'O Allah, have mercy on me through the Quran, and make it for me a guide, a light, guidance and mercy.',
  note: 'A dua commonly made at completing the Quran; Anas (ra) would gather his family at a khatam and make dua (Ad-Darimi).',
};

export default function CircleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useCircles();
  const c = store.circles.find((x) => x.id === id);
  const [picked, setPicked] = useState<number | null>(null);
  const [name, setName] = useState('');

  if (!c) {
    return (
      <Screen>
        <AppHeader back subtitle="Family khatam" />
        <T color={colors.textMuted}>This board was removed.</T>
      </Screen>
    );
  }

  const p = circleProgress(c);
  const slot = picked ? c.juz[picked - 1] : undefined;
  // A plain-text plan to send to the people who are reading with you.
  const plan = [`${c.name}: our Ramadan khatam, finished before night ${c.finishBy}`, ...c.members.map((m) => {
    const list = c.juz.flatMap((j, i) => (j.by === m.id ? [i + 1] : []));
    return `${m.id === ME ? 'Me' : m.name}: ${list.length ? `juz ${list.join(', ')}` : 'no juz yet'}`;
  })].join('\n');

  return (
    <Screen>
      <AppHeader back subtitle={c.name} right={<IconButton icon="share-variant" label="Share the plan" onPress={() => Share.share({ message: plan }).catch(() => {})} />} />

      <Card variant="gold" style={{ alignItems: 'center', gap: 10 }}>
        <Ring size={150} stroke={12} value={p}>
          <T v="monoLg" color={colors.goldBright}>{Math.round(p * 100)}%</T>
          <T v="labelXs" color={colors.textMuted}>{c.juz.filter((j) => j.done).length} of 30 juz</T>
        </Ring>
        {c.intention ? <T v="quote" color={colors.text} style={{ textAlign: 'center' }}>“{c.intention}”</T> : null}
        <Row gap={8}>
          <Pill label={`Before night ${c.finishBy}`} tone="moon" icon="flag-checkered" />
          {c.khatams ? <Pill label={`${c.khatams} khatam${c.khatams > 1 ? 's' : ''} done`} tone="emerald" icon="check-decagram" /> : null}
        </Row>
      </Card>

          <SectionHeader title="Juz board" subtitle="Tap a juz to give it to someone or mark it read." />
          <View style={styles.legend}>
            <Legend color={colors.emeraldBright} label="Read" />
            <Legend color={colors.gold} label="Yours" />
            <Legend color={colors.goldSoft} border label="Taken" />
            <Legend color="rgba(248,239,226,0.08)" label="Free" />
          </View>
          <View style={styles.grid}>
            {c.juz.map((j, i) => {
              const n = i + 1;
              const who = j.by ? memberOf(c, j.by) : undefined;
              const mine = j.by === ME;
              return (
                <Pressable
                  key={n}
                  accessibilityLabel={`Juz ${n}${j.done ? ', read' : who ? `, taken by ${who.name}` : ', free'}`}
                  onPress={() => setPicked(picked === n ? null : n)}
                  style={[
                    styles.cell,
                    j.done && { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldStroke },
                    !j.done && mine && { backgroundColor: colors.goldSoft, borderColor: colors.gold },
                    !j.done && !mine && who && { borderColor: colors.goldStroke },
                    picked === n && { borderColor: colors.text, borderWidth: 2 },
                  ]}
                >
                  <T v="monoSm" color={j.done ? colors.emeraldBright : mine ? colors.goldBright : colors.text} style={{ fontSize: 15 }}>{n}</T>
                  {j.done ? <Icon name="check" size={12} color={colors.emeraldBright} /> : who ? <T v="labelXs" color={who.color} style={{ fontSize: 8, letterSpacing: 0 }} numberOfLines={1}>{who.name}</T> : <View style={{ height: 11 }} />}
                </Pressable>
              );
            })}
          </View>

          {picked && slot ? (
            <Card variant="raised" style={{ gap: 10 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T v="headlineMd">Juz {picked}</T>
                <T v="bodySm" color={colors.textMuted}>from {SURAHS[JUZ[picked - 1].surah - 1].name} {JUZ[picked - 1].surah}:{JUZ[picked - 1].ayah}</T>
              </Row>
              {slot.done ? (
                <>
                  <T v="bodySm" color={colors.emeraldBright}>Read by {memberOf(c, slot.by)?.name ?? 'the family'}. Alhamdulillah.</T>
                  <GhostButton label="Not read yet" onPress={() => store.setDone(c.id, picked, false)} />
                </>
              ) : (
                <>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {c.members.map((m) => <Chip key={m.id} label={m.name} active={slot.by === m.id} onPress={() => store.assign(c.id, picked, slot.by === m.id ? undefined : m.id)} />)}
                  </View>
                  <Row gap={8}>
                    <GhostButton label="Open" icon="book-open-variant" onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(JUZ[picked - 1].surah), ayah: String(JUZ[picked - 1].ayah) } })} style={{ flex: 1 }} />
                    <GhostButton label="It is read" icon="check" tone="emerald" onPress={() => store.setDone(c.id, picked, true)} style={{ flex: 1 }} />
                  </Row>
                </>
              )}
            </Card>
          ) : null}

          {c.juz.some((j) => !j.by && !j.done) && c.members.length > 1 ? <GoldButton label="Share out the free juz" icon="shuffle-variant" onPress={() => store.shareOut(c.id)} /> : null}

          <Card variant="gold">
            <T v="labelXs" color={colors.gold}>When you finish together</T>
            <T v="arabic" color={colors.goldBright} style={{ textAlign: 'right', fontSize: 20, lineHeight: 38 }}>{KHATAM_DUA.ar}</T>
            <T v="bodySm" color={colors.text}>{KHATAM_DUA.en}</T>
            <T v="bodySm" color={colors.textFaint}>{KHATAM_DUA.note}</T>
          </Card>

      <SectionHeader title="People" subtitle="Only on this phone. Share the plan to send it to them." />
      <Card style={{ gap: 8 }}>
        {c.members.map((m) => {
          const taken = c.juz.filter((j) => j.by === m.id);
          return (
            <Row key={m.id} gap={10} style={{ paddingVertical: 4 }}>
              <Avatar name={m.name} size={34} ring={m.color} />
              <View style={{ flex: 1 }}>
                <T v="headlineSm">{m.name}</T>
                <T v="bodySm" color={colors.textMuted}>{taken.filter((j) => j.done).length} read · {taken.filter((j) => !j.done).length} to read</T>
              </View>
              {m.id !== ME ? <IconButton icon="close" label={`Remove ${m.name}`} color={colors.textFaint} onPress={() => store.removeMember(c.id, m.id)} /> : null}
            </Row>
          );
        })}
        <Row gap={8}>
          <TextInput value={name} onChangeText={setName} placeholder="Add a name" placeholderTextColor={colors.textFaint} style={styles.input} />
          <GhostButton label="Add" tone="gold" onPress={() => { if (name.trim()) store.addMember(c.id, name.trim()); setName(''); }} />
        </Row>
      </Card>

      <GhostButton
        label="Delete this board"
        tone="ember"
        onPress={() =>
          Alert.alert('Delete this board?', 'Its juz list and progress will be removed from this phone.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => { router.back(); store.remove(c.id); } },
          ])
        }
      />
    </Screen>
  );
}

function Legend({ color, label, border }: { color: string; label: string; border?: boolean }) {
  return (
    <Row gap={4}>
      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color, borderWidth: border ? 1 : 0, borderColor: colors.goldStroke }} />
      <T v="bodySm" color={colors.textMuted}>{label}</T>
    </Row>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '18%', aspectRatio: 1.1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  input: { flex: 1, height: 42, paddingHorizontal: 12, borderRadius: radius.md, color: colors.text, fontFamily: fonts.regular, backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
});

