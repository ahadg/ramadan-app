// Start a circle: a group khatam (split the 30 juz) or a shared dhikr goal.
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppHeader, Card, Chip, GoldButton, Row, Screen, T } from '@/components/ui';
import { DHIKR } from '@/data/dhikr';
import { useCircles } from '@/store/circles';
import { colors, fonts, radius } from '@/theme/tokens';

const FINISH = [
  { n: 27, label: 'Night 27' },
  { n: 29, label: 'Night 29' },
  { n: 30, label: 'Before Eid' },
  { n: 20, label: 'Before last ten' },
];
const GOALS = [10000, 33000, 100000];

export default function NewCircle() {
  const create = useCircles((s) => s.create);
  const [kind, setKind] = useState<'khatam' | 'dhikr'>('khatam');
  const [name, setName] = useState('');
  const [intention, setIntention] = useState('');
  const [finishBy, setFinishBy] = useState(27);
  const [dhikrId, setDhikrId] = useState('salawat');
  const [goal, setGoal] = useState(33000);

  const submit = () => {
    const id = create({ name: name.trim() || (kind === 'khatam' ? 'Our Ramadan Khatam' : 'Our Dhikr Circle'), kind, intention: intention.trim() || undefined, finishBy, dhikrId, goal });
    router.replace({ pathname: '/circle/[id]', params: { id } });
  };

  return (
    <Screen>
      <AppHeader back subtitle="New circle" />
      <Row gap={8}>
        <Card variant={kind === 'khatam' ? 'gold' : 'glass'} onPress={() => setKind('khatam')} style={{ flex: 1 }}>
          <T v="headlineSm" color={kind === 'khatam' ? colors.goldBright : colors.text}>Group khatam</T>
          <T v="bodySm" color={colors.textMuted}>Split the 30 juz and finish the Quran together.</T>
        </Card>
        <Card variant={kind === 'dhikr' ? 'emerald' : 'glass'} onPress={() => setKind('dhikr')} style={{ flex: 1 }}>
          <T v="headlineSm" color={kind === 'dhikr' ? colors.emeraldBright : colors.text}>Dhikr goal</T>
          <T v="bodySm" color={colors.textMuted}>One shared count everyone adds to.</T>
        </Card>
      </Row>

      <Field label="Name">
        <TextInput value={name} onChangeText={setName} placeholder={kind === 'khatam' ? 'Family Khatam' : '100k Salawat'} placeholderTextColor={colors.textFaint} style={styles.input} />
      </Field>
      <Field label="Intention (optional)">
        <TextInput value={intention} onChangeText={setIntention} placeholder="For our parents, for the ummah…" placeholderTextColor={colors.textFaint} style={styles.input} />
      </Field>

      {kind === 'dhikr' ? (
        <>
          <Field label="Dhikr">
            <View style={styles.wrap}>
              {DHIKR.map((d) => (
                <Chip key={d.id} label={d.latin} active={dhikrId === d.id} onPress={() => setDhikrId(d.id)} />
              ))}
            </View>
          </Field>
          <Field label="Goal">
            <Row gap={8}>
              {GOALS.map((g) => (
                <Chip key={g} label={g.toLocaleString()} active={goal === g} onPress={() => setGoal(g)} />
              ))}
            </Row>
          </Field>
        </>
      ) : null}

      <Field label="Finish by">
        <View style={styles.wrap}>
          {FINISH.map((f) => (
            <Chip key={f.n} label={f.label} active={finishBy === f.n} onPress={() => setFinishBy(f.n)} />
          ))}
        </View>
      </Field>

      <GoldButton label="Create and invite" icon="account-multiple-plus" onPress={submit} />
      <T v="bodySm" color={colors.textFaint}>You will get a 6-letter code to share. Many families aim to finish on the 27th night.</T>
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <T v="labelXs" color={colors.textMuted}>{label}</T>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  input: { height: 46, paddingHorizontal: 14, borderRadius: radius.md, color: colors.text, fontFamily: fonts.regular, fontSize: 15, backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
