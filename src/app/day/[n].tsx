// One day of Ramadan: its theme and ayah, what happened on it, the night
// before it, your deeds and prayers, and a private reflection note.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Moon } from '@/components/Moon';
import { AppHeader, Card, Chip, Icon, Pill, Row, Screen, SectionHeader, T } from '@/components/ui';
import { surahByNumber } from '@/data/quran';
import { LAST_TEN_NIGHT, SIGNIFICANCE, deedsFor, isOddNight, phaseColor, phaseOf, themeOf } from '@/data/ramadan';
import { PRAYER_META } from '@/lib/prayerTimes';
import { useToday } from '@/lib/today';
import { trackKey, useTracker } from '@/store/tracker';
import { colors, fonts, radius } from '@/theme/tokens';

export default function DayScreen() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const day = Math.max(1, Math.min(30, Number(n) || 1));
  const { ramadan } = useToday(60000);
  const year = ramadan.year;
  const log = useTracker((s) => s.days[trackKey(year, day)]);
  const { toggleDeed, togglePrayer, setNote } = useTracker();
  const [note, setLocal] = useState(log?.note ?? '');
  const theme = themeOf(day);
  const phase = phaseOf(day);
  const pc = phaseColor(day);
  const notes = [...(SIGNIFICANCE[day] ?? []), ...(day >= 21 ? LAST_TEN_NIGHT : [])];
  const go = (d: number) => router.replace({ pathname: '/day/[n]', params: { n: String(d) } });

  return (
    <Screen>
      <AppHeader back subtitle={`Day ${day}`} />
      <Card style={{ borderColor: `${pc.main}66`, alignItems: 'center', gap: 6 }}>
        <Moon day={day} size={72} />
        <Pill label={`${phase.title} · ${phase.meaning}`} tone={phase.id === 'rahmah' ? 'moon' : phase.id === 'maghfirah' ? 'emerald' : 'gold'} />
        <T v="headlineLg" style={{ textAlign: 'center' }}>{theme.theme}</T>
        {isOddNight(day) ? <Pill label={`Night ${day} is an odd night`} tone="gold" icon="star-four-points" /> : null}
        <T v="quote" color={colors.text} style={{ textAlign: 'center', fontSize: 16, lineHeight: 24 }}>“{theme.ayah}”</T>
        <Pressable onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(theme.ref[0]), ayah: String(theme.ref[1]) } })}>
          <T v="labelMd" color={pc.main}>{surahByNumber(theme.ref[0]).name} {theme.ref[0]}:{theme.ref[1]} · read ›</T>
        </Pressable>
        <Row gap={8} style={styles.deed}>
          <Icon name="seed-outline" size={16} color={colors.emeraldBright} />
          <T v="bodySm" style={{ flex: 1 }}>{theme.deed}</T>
        </Row>
      </Card>

      {notes.length ? <SectionHeader title="Why this day matters" /> : null}
      {notes.map((s) => (
        <Card key={s.title} style={{ flexDirection: 'row', gap: 12 }}>
          <Icon name={s.icon} size={22} color={s.kind === 'event' ? colors.moon : s.kind === 'night' ? colors.gold : colors.emeraldBright} />
          <View style={{ flex: 1, gap: 3 }}>
            <T v="headlineSm">{s.title}</T>
            <T v="bodySm" color={colors.textMuted}>{s.detail}</T>
            {s.source ? <T v="labelMd" color={colors.gold} style={{ fontSize: 11 }}>{s.source}</T> : null}
          </View>
        </Card>
      ))}

      <SectionHeader title="Prayers" />
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {PRAYER_META.map((p) => (
          <Chip key={p.id} label={`${log?.prayers[p.id] ? '✓ ' : ''}${p.name}`} active={!!log?.prayers[p.id]} onPress={() => togglePrayer(year, day, p.id)} />
        ))}
      </Row>

      <SectionHeader title="Deeds" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {deedsFor(day).map((d) => {
          const on = !!log?.deeds[d.id];
          return (
            <Pressable key={d.id} onPress={() => toggleDeed(year, day, d.id)} style={[styles.chip, on && { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldStroke }]}>
              <Icon name={on ? 'check-circle' : d.icon} size={16} color={on ? colors.emeraldBright : colors.textMuted} />
              <T v="labelMd" color={on ? colors.emeraldBright : colors.text}>{d.label}</T>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title="Reflection" subtitle="Private, saved on this device" />
      <TextInput
        value={note}
        onChangeText={setLocal}
        onEndEditing={() => setNote(year, day, note)}
        onBlur={() => setNote(year, day, note)}
        multiline
        placeholder="What did today teach you? What will you ask Allah for tonight?"
        placeholderTextColor={colors.textFaint}
        style={styles.note}
      />

      <Row style={{ justifyContent: 'space-between' }}>
        {day > 1 ? <Chip label={`‹ Day ${day - 1}`} onPress={() => go(day - 1)} /> : <View />}
        {day < 30 ? <Chip label={`Day ${day + 1} ›`} onPress={() => go(day + 1)} /> : <View />}
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  deed: { marginTop: 6, padding: 10, borderRadius: radius.md, backgroundColor: colors.emeraldSoft, alignSelf: 'stretch' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 },
  note: { minHeight: 110, padding: 14, borderRadius: radius.lg, color: colors.text, fontFamily: fonts.regular, fontSize: 15, textAlignVertical: 'top', backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
});
