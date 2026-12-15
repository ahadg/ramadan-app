// Zakat al-Fitr and sadaqah: work out what is due for your household, mark it
// paid, and keep a private list of what you gave. No money moves through the app.
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Stepper } from '@/components/NightGrid';
import { AppHeader, Card, Enter, GhostButton, GoldButton, Icon, Pill, Row, Screen, SectionHeader, T } from '@/components/ui';
import { dateKey, ramadanKey, useToday } from '@/lib/today';
import { EMPTY_GIVING, useGiving } from '@/store/giving';
import { colors, fonts, radius } from '@/theme/tokens';

/** "12.50" or "12,50" → 12.5; anything else → 0. */
const parse = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
};

export default function GivingScreen() {
  const r = useToday(60000).ramadan;
  const key = ramadanKey(r);
  const s = useGiving();
  const g = s.years[key] ?? EMPTY_GIVING;
  const [per, setPer] = useState(g.perPerson ? String(g.perPerson) : '');
  const [amount, setAmount] = useState('');
  const [to, setTo] = useState('');
  const money = (n: number) => `${s.currency ? `${s.currency} ` : ''}${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  const total = g.people * g.perPerson;

  return (
    <Screen>
      <AppHeader back subtitle="Giving" />
      <Enter>
        <Card variant={g.paidOn ? 'emerald' : 'gold'} style={{ gap: 14 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="headlineMd">Zakat al-Fitr</T>
            {g.paidOn ? <Pill label="Paid" tone="emerald" icon="check" /> : <Pill label="Before the Eid prayer" tone="gold" />}
          </Row>
          <T v="bodySm" color={colors.textMuted}>One sa‘ of staple food (roughly 2.5 to 3 kg) for every Muslim in the household, young and old, given before people go out to the Eid prayer (Bukhari 1503). Many masjids publish a cash amount. Use theirs.</T>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="bodyMd">People</T>
            <Stepper label="people" value={g.people} min={1} max={50} onChange={(people) => s.patch(key, { people })} />
          </Row>
          <Row gap={8}>
            <TextInput accessibilityLabel="Currency" value={s.currency} onChangeText={s.setCurrency} placeholder="Currency" placeholderTextColor={colors.textFaint} autoCapitalize="characters" style={[styles.input, { width: 96 }]} />
            <TextInput
              accessibilityLabel="Amount per person"
              value={per}
              onChangeText={(x) => {
                setPer(x);
                s.patch(key, { perPerson: parse(x) });
              }}
              placeholder="Amount per person"
              placeholderTextColor={colors.textFaint}
              keyboardType="decimal-pad"
              style={[styles.input, { flex: 1 }]}
            />
          </Row>
          {total ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="bodyMd" color={colors.textMuted}>For your household</T>
              <T v="monoLg" color={colors.goldBright}>{money(total)}</T>
            </Row>
          ) : null}
          {g.paidOn ? <GhostButton label="Mark as not paid" onPress={() => s.patch(key, { paidOn: undefined })} /> : <GoldButton label="I have paid it" icon="check" onPress={() => s.patch(key, { paidOn: dateKey() })} />}
        </Card>
      </Enter>

      <SectionHeader title="Sadaqah" subtitle={g.gifts.length ? `${g.gifts.length} this Ramadan · ${money(g.gifts.reduce((a, x) => a + x.amount, 0))}` : 'A private list, only for you'} />
      <Card style={{ gap: 10 }}>
        <Row gap={8}>
          <TextInput accessibilityLabel="Amount given" value={amount} onChangeText={setAmount} placeholder="Amount" placeholderTextColor={colors.textFaint} keyboardType="decimal-pad" style={[styles.input, { width: 96 }]} />
          <TextInput accessibilityLabel="Given to" value={to} onChangeText={setTo} placeholder="To (optional)" placeholderTextColor={colors.textFaint} style={[styles.input, { flex: 1 }]} />
        </Row>
        <GhostButton
          label="Add to my list"
          icon="plus"
          tone="gold"
          onPress={() => {
            const n = parse(amount);
            if (!n) return;
            s.addGift(key, { day: dateKey(), amount: n, to: to.trim() || undefined });
            setAmount('');
            setTo('');
          }}
        />
        {g.gifts.map((x) => (
          <Row key={x.id} gap={10} style={{ paddingVertical: 4 }}>
            <Icon name="hand-heart-outline" size={18} color={colors.emeraldBright} />
            <View style={{ flex: 1 }}>
              <T v="bodyMd">{x.to ?? 'Sadaqah'}</T>
              <T v="bodySm" color={colors.textMuted}>{new Date(`${x.day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</T>
            </View>
            <T v="monoSm" style={{ fontSize: 14 }}>{money(x.amount)}</T>
            <Pressable accessibilityRole="button" accessibilityLabel="Remove" hitSlop={12} onPress={() => s.removeGift(key, x.id)}>
              <Icon name="close" size={18} color={colors.textFaint} />
            </Pressable>
          </Row>
        ))}
      </Card>
      <Card variant="moon">
        <T v="bodyMd">The Prophet ﷺ was the most generous of people, and he was most generous in Ramadan.</T>
        <T v="labelMd" color={colors.moon}>Bukhari 6, meaning</T>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { height: 46, paddingHorizontal: 14, borderRadius: radius.md, color: colors.text, fontFamily: fonts.regular, fontSize: 15, backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
});
