// One circle. Khatam: a 30-juz board where each member claims a juz, reads
// it and marks it done; when all 30 are done the group's khatam is counted and
// a new round opens. Dhikr: add to the shared count. Both have a short chat.
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, TextInput, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { AppHeader, Card, GhostButton, GoldButton, Icon, IconButton, Pill, ProgressBar, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { dhikrById } from '@/data/dhikr';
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
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);

  if (!c) {
    return (
      <Screen>
        <AppHeader back subtitle="Circle" />
        <T color={colors.textMuted}>This circle no longer exists.</T>
      </Screen>
    );
  }

  const khatam = c.kind === 'khatam';
  const p = circleProgress(c);
  const slot = picked ? c.juz[picked - 1] : undefined;
  const invite = `Join my Ramadan ${khatam ? 'khatam' : 'dhikr'} circle “${c.name}” in Noor. Code: ${c.code}`;

  const copy = async () => {
    await Clipboard.setStringAsync(c.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Screen>
      <AppHeader back subtitle={c.name} right={<IconButton icon="share-variant" label="Invite" onPress={() => Share.share({ message: invite }).catch(() => {})} />} />

      <Card variant={khatam ? 'gold' : 'emerald'} style={{ alignItems: 'center', gap: 10 }}>
        <Ring size={150} stroke={12} value={p}>
          <T v="monoLg" color={khatam ? colors.goldBright : colors.emeraldBright}>{Math.round(p * 100)}%</T>
          <T v="labelXs" color={colors.textMuted}>{khatam ? `${c.juz.filter((j) => j.done).length} of 30 juz` : `${c.dhikr!.count.toLocaleString()}`}</T>
        </Ring>
        {c.intention ? <T v="quote" color={colors.text} style={{ textAlign: 'center' }}>“{c.intention}”</T> : null}
        <Row gap={8}>
          <Pill label={`Finish by night ${c.finishBy}`} tone="moon" icon="flag-checkered" />
          {c.khatams ? <Pill label={`${c.khatams} khatam${c.khatams > 1 ? 's' : ''} done`} tone="emerald" icon="check-decagram" /> : null}
        </Row>
        <Pressable onPress={copy} style={styles.code}>
          <T v="labelXs" color={colors.textMuted}>Invite code</T>
          <T v="monoLg" color={colors.text} style={{ letterSpacing: 4, fontSize: 22 }}>{c.code}</T>
          <T v="labelMd" color={colors.gold}>{copied ? 'Copied' : 'Tap to copy'}</T>
        </Pressable>
      </Card>

      {khatam ? (
        <>
          <SectionHeader title="Juz board" subtitle="Tap a free juz to take it. Read it, then mark it done." />
          <View style={styles.legend}>
            <Legend color={colors.emeraldBright} label="Read" />
            <Legend color={colors.gold} label="Yours" />
            <Legend color={colors.goldSoft} border label="Taken" />
            <Legend color="rgba(221,225,254,0.08)" label="Free" />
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
                <T v="bodySm" color={colors.emeraldBright}>Read by {slot.by ? memberOf(c, slot.by)?.name : 'the circle'}. Jazakallahu khayran.</T>
              ) : !slot.by ? (
                <GoldButton label={`Take Juz ${picked}`} icon="hand-back-right-outline" onPress={() => store.claim(c.id, picked)} />
              ) : slot.by === ME ? (
                <Row gap={8}>
                  <GhostButton label="Read" icon="book-open-variant" onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(JUZ[picked - 1].surah), ayah: String(JUZ[picked - 1].ayah) } })} style={{ flex: 1 }} />
                  <GhostButton label="Done" icon="check" tone="emerald" onPress={() => store.complete(c.id, picked)} style={{ flex: 1 }} />
                  <GhostButton label="Release" onPress={() => store.release(c.id, picked)} />
                </Row>
              ) : (
                <T v="bodySm" color={colors.textMuted}>{memberOf(c, slot.by)?.name} is reading this juz.</T>
              )}
            </Card>
          ) : null}

          <Card variant="gold">
            <T v="labelXs" color={colors.gold}>When the circle completes</T>
            <T v="arabic" color={colors.goldBright} style={{ textAlign: 'right', fontSize: 20, lineHeight: 38 }}>{KHATAM_DUA.ar}</T>
            <T v="bodySm" color={colors.text}>{KHATAM_DUA.en}</T>
            <T v="bodySm" color={colors.textFaint}>{KHATAM_DUA.note}</T>
          </Card>
        </>
      ) : (
        <DhikrCircle id={c.id} />
      )}

      <SectionHeader title="Members" subtitle={`${c.members.length} in this circle`} />
      <Card>
        {c.members.map((m) => {
          const taken = c.juz.filter((j) => j.by === m.id);
          return (
            <Row key={m.id} gap={10} style={{ paddingVertical: 4 }}>
              <Avatar name={m.name} size={34} ring={m.color} />
              <View style={{ flex: 1 }}>
                <T v="headlineSm">{m.name}</T>
                {khatam ? <T v="bodySm" color={colors.textMuted}>{taken.filter((j) => j.done).length} read · {taken.filter((j) => !j.done).length} reading</T> : null}
              </View>
              {m.id !== ME ? <GhostButton label="Salam" icon="hand-wave-outline" onPress={() => store.send(c.id, `As-salamu alaykum ${m.name}! Keep going 💛`)} /> : null}
            </Row>
          );
        })}
      </Card>

      <SectionHeader title="Encourage each other" />
      <Card style={{ gap: 10 }}>
        {c.messages.length === 0 ? <T v="bodySm" color={colors.textMuted}>No messages yet. Say bismillah to start.</T> : null}
        {c.messages.slice(-8).map((m) => {
          const who = m.by === 'noor' ? { name: 'Noor', color: colors.gold } : memberOf(c, m.by) ?? { name: 'Member', color: colors.moon };
          const mine = m.by === ME;
          return (
            <View key={m.id} style={[styles.msg, mine && styles.msgMine]}>
              <T v="labelMd" color={who.color}>{mine ? 'You' : who.name}</T>
              <T v="bodyMd">{m.text}</T>
            </View>
          );
        })}
        <Row gap={8}>
          <TextInput value={msg} onChangeText={setMsg} placeholder="Write something kind…" placeholderTextColor={colors.textFaint} style={styles.input} />
          <GhostButton
            label="Send"
            tone="gold"
            onPress={() => {
              if (msg.trim()) store.send(c.id, msg.trim());
              setMsg('');
            }}
          />
        </Row>
      </Card>

      <GhostButton label="Leave circle" tone="ember" onPress={() => { store.leave(c.id); router.back(); }} />
    </Screen>
  );
}

function DhikrCircle({ id }: { id: string }) {
  const store = useCircles();
  const c = store.circles.find((x) => x.id === id)!;
  const d = dhikrById(c.dhikr!.id);
  const left = Math.max(0, c.dhikr!.goal - c.dhikr!.count);
  return (
    <Card variant="emerald" style={{ gap: 12 }}>
      <T v="arabic" color={colors.emeraldBright} style={{ textAlign: 'center', fontSize: 26, lineHeight: 48 }}>{d.ar}</T>
      <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>{d.latin} · {d.en}</T>
      <ProgressBar value={c.dhikr!.count / c.dhikr!.goal} tone="emerald" height={10} />
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="monoSm" color={colors.text}>You added {c.dhikr!.mine.toLocaleString()}</T>
        <T v="monoSm" color={colors.textMuted}>{left.toLocaleString()} to go</T>
      </Row>
      <Pressable onPress={() => store.addDhikr(id, 1)} style={({ pressed }) => [styles.tap, pressed && { transform: [{ scale: 0.97 }] }]}>
        <Icon name="fingerprint" size={36} color={colors.onGold} />
        <T v="headlineSm" color={colors.onGold}>Tap to add 1</T>
      </Pressable>
      <Row gap={8}>
        {[33, 100, 500].map((n) => (
          <GhostButton key={n} label={`+${n} I said`} tone="emerald" onPress={() => store.addDhikr(id, n)} style={{ flex: 1 }} />
        ))}
      </Row>
    </Card>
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
  code: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 24, borderRadius: radius.lg, backgroundColor: colors.recessed, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.glassStrokeStrong },
  legend: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '18%', aspectRatio: 1.1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  msg: { alignSelf: 'flex-start', maxWidth: '88%', padding: 10, borderRadius: radius.lg, backgroundColor: colors.glass2, gap: 2 },
  msgMine: { alignSelf: 'flex-end', backgroundColor: colors.goldSoft },
  input: { flex: 1, height: 42, paddingHorizontal: 12, borderRadius: radius.md, color: colors.text, fontFamily: fonts.regular, backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  tap: { height: 110, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: colors.emeraldBright },
});

