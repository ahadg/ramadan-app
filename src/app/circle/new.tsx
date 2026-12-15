// Start a family khatam: a name, who is reading, and the night to finish by.
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppHeader, Chip, GoldButton, Screen, T } from '@/components/ui';
import { useCircles } from '@/store/circles';
import { colors, fonts, radius } from '@/theme/tokens';

const FINISH = [
  { n: 27, label: 'Night 27' },
  { n: 29, label: 'Night 29' },
  { n: 30, label: 'Before Eid' },
  { n: 20, label: 'Before last ten' },
];

export default function NewCircle() {
  const create = useCircles((s) => s.create);
  const [name, setName] = useState('');
  const [intention, setIntention] = useState('');
  const [finishBy, setFinishBy] = useState(27);
  const [people, setPeople] = useState('');

  const submit = () => {
    const id = create({ name: name.trim() || 'Our Ramadan khatam', intention: intention.trim() || undefined, finishBy, people: people.split(',').map((x) => x.trim()).filter(Boolean) });
    router.replace({ pathname: '/circle/[id]', params: { id } });
  };

  return (
    <Screen>
      <AppHeader back subtitle="New family khatam" />
      <Field label="Name">
        <TextInput value={name} onChangeText={setName} placeholder="Family khatam" placeholderTextColor={colors.textFaint} style={styles.input} />
      </Field>
      <Field label="Intention (optional)">
        <TextInput value={intention} onChangeText={setIntention} placeholder="For our parents, for the ummah…" placeholderTextColor={colors.textFaint} style={styles.input} />
      </Field>

      <Field label="Who is reading with you">
        <TextInput value={people} onChangeText={setPeople} placeholder="Ammi, Yusuf, Hafsa" placeholderTextColor={colors.textFaint} style={styles.input} />
      </Field>

      <Field label="Finish by">
        <View style={styles.wrap}>
          {FINISH.map((f) => (
            <Chip key={f.n} label={f.label} active={finishBy === f.n} onPress={() => setFinishBy(f.n)} />
          ))}
        </View>
      </Field>

      <GoldButton label="Create" icon="account-multiple-plus" onPress={submit} />
      <T v="bodySm" color={colors.textFaint}>Separate names with commas. You can share the juz out on the next screen.</T>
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
