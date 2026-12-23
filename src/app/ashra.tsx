// The three tens (ashras) of Ramadan: mercy, forgiveness and freedom from the
// Fire. For each ten: why it matters (sourced), its duas with a counter, its
// dhikr, and ten small steps, one for each day, ticked off as you go.
// The content lives in data/ashra.ts, with a note on the weak narration.
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';
import { Stars } from '@/components/Ambient';
import { AppHeader, Card, GhostButton, Icon, Pill, Row, Screen, SectionHeader, T } from '@/components/ui';
import { ABOUT_THE_TENS, ASHRAS, type AshraDua } from '@/data/ashra';
import { useDevotion } from '@/data/DevotionContext';
import { dhikrById } from '@/data/dhikr';
import { PHASES, phaseOf, type PhaseId } from '@/data/ramadan';
import { dateKey, ramadanKey, useToday } from '@/lib/today';
import { useAshraSteps } from '@/store/ashraSteps';
import { useDhikr } from '@/store/dhikr';
import { colors, phaseColors, radius, space } from '@/theme/tokens';

const HERO: Record<PhaseId, [string, string, string]> = {
  rahmah: ['#5B3A9E', '#3A2266', '#1F1238'],
  maghfirah: ['#0F6E5A', '#1E3F55', '#1F1238'],
  najat: ['#8A5418', '#4E2860', '#1F1238'],
};
const FIRST_DAY: Record<PhaseId, number> = { rahmah: 1, maghfirah: 11, najat: 21 };

export default function AshraScreen() {
  const params = useLocalSearchParams<{ ten?: string }>();
  const t = useToday(60000);
  const r = t.ramadan;
  const current: PhaseId | null = r.inRamadan ? phaseOf(r.day).id : null;
  const [ten, setTen] = useState<PhaseId>((PHASES.some((p) => p.id === params.ten) ? params.ten : current ?? 'rahmah') as PhaseId);
  const [about, setAbout] = useState(false);
  const phase = PHASES.find((p) => p.id === ten)!;
  const a = ASHRAS[ten];
  const pc = phaseColors[ten];
  const key = ramadanKey(r);
  const steps = useAshraSteps();
  const first = FIRST_DAY[ten];
  const doneCount = a.days.filter((_, i) => steps.done[`${key}-${first + i}`]).length;
  const today = r.inRamadan && ten === current ? r.day : null;

  return (
    <Screen>
      <AppHeader back subtitle="The three tens" />

      <Row gap={8}>
        {PHASES.map((p) => {
          const on = p.id === ten;
          const c = phaseColors[p.id];
          return (
            <Pressable key={p.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setTen(p.id)} style={[styles.tab, on && { backgroundColor: c.soft, borderColor: c.main }]}>
              <T v="arabic" color={on ? c.main : colors.textMuted} style={{ fontSize: 20, lineHeight: 34 }}>{p.arabic}</T>
              <T v="labelMd" color={on ? colors.text : colors.textMuted} style={{ fontSize: 12 }}>{p.meaning}</T>
              <T v="monoSm" color={colors.textFaint} style={{ fontSize: 10 }}>Days {p.days[0]}–{p.days[1]}</T>
              {p.id === current ? <View style={[styles.now, { backgroundColor: c.main }]}><T v="labelXs" color={colors.onGold} style={{ fontSize: 8.5 }}>Now</T></View> : null}
            </Pressable>
          );
        })}
      </Row>

      <View style={[styles.hero, { borderColor: pc.main + '66' }]}>
        <LinearGradient colors={HERO[ten]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Stars count={ten === 'najat' ? 26 : 12} />
        <Pill label={`Days ${phase.days[0]}–${phase.days[1]}`} tone={ten === 'rahmah' ? 'moon' : ten === 'maghfirah' ? 'emerald' : 'gold'} />
        <T v="displayHero" style={{ fontSize: 32, lineHeight: 38 }}>{phase.title}</T>
        <T v="bodyMd" color={colors.text} style={{ opacity: 0.9 }}>{phase.focus}</T>
        <Row gap={4} style={{ marginTop: 6 }}>
          {a.days.map((_, i) => {
            const d = first + i;
            const ok = steps.done[`${key}-${d}`];
            const isToday = today === d;
            return <View key={d} style={[styles.seg, { backgroundColor: ok ? pc.main : 'rgba(255,255,255,0.14)' }, isToday && { borderWidth: 2, borderColor: colors.text }]} />;
          })}
        </Row>
        <T v="bodySm" color={colors.textMuted}>{doneCount} of 10 steps done{today ? ` · today is day ${today}` : ''}</T>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setAbout(!about);
        }}
        style={styles.about}
      >
        <Row gap={8}>
          <Icon name="information-outline" size={18} color={colors.moon} />
          <T v="labelMd" style={{ flex: 1 }}>About dividing Ramadan into three</T>
          <Icon name={about ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
        </Row>
        {about ? <T v="bodySm" color={colors.textMuted}>{ABOUT_THE_TENS}</T> : null}
      </Pressable>

      <SectionHeader title="Why it matters" subtitle="From the Quran and authentic hadith" />
      <Card style={{ gap: 12 }}>
        {a.virtue.map((v) => (
          <Row key={v.source} gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={[styles.bar, { backgroundColor: pc.main }]} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="quote" color={colors.text}>“{v.text}”</T>
              <T v="labelXs" color={pc.main}>{v.source}</T>
            </View>
          </Row>
        ))}
      </Card>

      <SectionHeader title="Duas for this ten" subtitle="Say them in sujud, before iftar and in the last third" />
      {a.duas.map((d) => <DuaCard key={d.id} d={d} tint={pc.main} />)}

      <SectionHeader title="Dhikr for this ten" subtitle="Tap one to count it" />
      <View style={{ gap: 8 }}>
        {a.dhikr.map((id) => {
          const p = dhikrById(id);
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              onPress={() => {
                useDhikr.getState().select(id);
                router.navigate('/dhikr');
              }}
              style={({ pressed }) => [styles.dhikr, { borderColor: pc.main + '55' }, pressed && { opacity: 0.8 }]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <T v="arabic" color={pc.main} style={{ fontSize: 19, lineHeight: 34, textAlign: 'right' }}>{p.ar}</T>
                <T v="bodySm" color={colors.textMuted}>{p.en}</T>
                <T v="labelXs" color={colors.textFaint} style={{ textTransform: 'none' }}>{p.target}× · {p.source}</T>
              </View>
              <View style={[styles.count, { backgroundColor: pc.soft }]}>
                <Icon name="fingerprint" size={20} color={pc.main} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title="Ten days, ten steps" subtitle="One small action a day. Tick it when you’ve done it." />
      {a.days.map((s, i) => {
        const d = first + i;
        const k = `${key}-${d}`;
        const ok = !!steps.done[k];
        const isToday = today === d;
        return (
          <Pressable
            key={d}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: ok }}
            onPress={() => steps.toggle(k)}
            style={[styles.step, isToday && { borderColor: pc.main, backgroundColor: pc.soft }, ok && { borderColor: colors.emeraldStroke }]}
          >
            <View style={[styles.dayNum, { borderColor: isToday ? pc.main : colors.glassStrokeStrong }, ok && { backgroundColor: colors.emeraldBright, borderColor: colors.emeraldBright }]}>
              {ok ? <Icon name="check" size={16} color={colors.onGold} /> : <T v="monoSm" color={isToday ? pc.main : colors.textMuted}>{d}</T>}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Row gap={6}>
                <Icon name={s.icon} size={16} color={pc.main} />
                <T v="headlineSm" style={{ flex: 1, fontSize: 15 }}>{s.title}</T>
                {isToday ? <Pill label="Today" tone="gold" /> : null}
              </Row>
              <T v="bodySm" color={colors.textMuted}>{s.detail}</T>
              {s.source ? <T v="labelXs" color={colors.textFaint} style={{ textTransform: 'none' }}>{s.source}</T> : null}
            </View>
          </Pressable>
        );
      })}

      {ten === 'najat' ? <GhostButton label="Plan the last ten nights" icon="star-four-points" tone="gold" onPress={() => router.push('/qadr')} /> : null}
      {ten !== 'najat' ? (
        <GhostButton label={`Next: ${PHASES[PHASES.findIndex((p) => p.id === ten) + 1].title}`} icon="arrow-right" onPress={() => setTen(PHASES[PHASES.findIndex((p) => p.id === ten) + 1].id)} />
      ) : null}
      <T v="bodySm" color={colors.textFaint} style={{ textAlign: 'center' }}>Every text shows its source. Ask a scholar you trust about anything you are unsure of.</T>
    </Screen>
  );
}

/** A dua with Arabic, transliteration, meaning and source; counts it if it is also a dhikr. */
function DuaCard({ d, tint }: { d: AshraDua; tint: string }) {
  const counterId = { 'r-23-118': 'rabbighfir', 'm-tub': 'tubalayya', 'n-afw': 'afw' }[d.id];
  const { tap, byDay } = useDhikr();
  const { markTasbih } = useDevotion();
  const said = counterId ? (byDay[dateKey()]?.[counterId] ?? 0) : 0;
  const [open, setOpen] = useState(d.ar.length < 120);
  return (
    <Card style={{ gap: 8 }}>
      <Pressable onPress={() => setOpen(!open)} disabled={d.ar.length < 120}>
        <T v="arabic" color={tint} style={{ textAlign: 'center', fontSize: 22, lineHeight: 42 }} numberOfLines={open ? undefined : 2}>{d.ar}</T>
        {!open ? <T v="labelMd" color={colors.textMuted} style={{ textAlign: 'center' }}>Show all</T> : null}
      </Pressable>
      <T v="bodySm" color={colors.textMuted} style={{ fontStyle: 'italic' }}>{d.latin}</T>
      <T v="bodyMd">{d.en}</T>
      <T v="bodySm" color={colors.textMuted}>{d.why}</T>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="labelXs" color={tint}>{d.source}</T>
        {counterId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Say it, ${said} today`}
            onPress={() => {
              tap(counterId);
              markTasbih();
            }}
            style={({ pressed }) => [styles.say, { borderColor: tint }, pressed && { opacity: 0.7 }]}
          >
            <Icon name="fingerprint" size={14} color={tint} />
            <T v="labelMd" color={tint} style={{ fontSize: 12 }}>Say it · {said}</T>
          </Pressable>
        ) : null}
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStroke, backgroundColor: colors.glass1 },
  now: { position: 'absolute', top: -7, paddingHorizontal: 7, paddingVertical: 1, borderRadius: 8 },
  hero: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, padding: space.md + 2, gap: 6 },
  seg: { flex: 1, height: 8, borderRadius: 4 },
  about: { gap: 8, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.moonStroke, backgroundColor: colors.moonSoft },
  bar: { width: 3, alignSelf: 'stretch', borderRadius: 2 },
  dhikr: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1, backgroundColor: colors.glass1 },
  count: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  step: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStroke, backgroundColor: colors.glass1 },
  dayNum: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  say: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1 },
});
