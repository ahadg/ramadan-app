// Dhikr: a tasbih counter with Ramadan presets (the Qadr dua is highlighted in
// the last ten), today's totals, and the duas collection.
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BreathingOrb } from '@/components/Ambient';
import { Card, GhostButton, Icon, Pill, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { ASHRAS } from '@/data/ashra';
import { DHIKR, dhikrById } from '@/data/dhikr';
import { PHASES, phaseOf } from '@/data/ramadan';
import { useDevotion } from '@/data/DevotionContext';
import { DUA_CATEGORIES } from '@/data/duas';
import { dateKey, useToday } from '@/lib/today';
import { todayTotal, useDhikr } from '@/store/dhikr';
import { colors, radius, space } from '@/theme/tokens';

export default function DhikrTab() {
  const { ramadan } = useToday(60000);
  const lastTen = ramadan.inRamadan && ramadan.day >= 20;
  // In Ramadan, the dhikr for this ten (rahmah, maghfirah, najat) come first.
  const ashra = ramadan.inRamadan ? ASHRAS[phaseOf(lastTen ? 21 : ramadan.day).id] : null;
  const phase = ashra ? PHASES.find((p) => p.id === ashra.id)! : null;
  const { selected, select, tap, reset, byDay, total } = useDhikr();
  const d = dhikrById(selected);
  const count = byDay[dateKey()]?.[selected] ?? 0;
  const rounds = Math.floor(count / d.target);
  const inRound = count % d.target;
  const { markTasbih } = useDevotion();
  const pop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (ashra && selected === 'subhanallah' && count === 0) select(ashra.dhikr[0]);
  }, [ashra?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const onTap = () => {
    tap();
    markTasbih();
    pop.setValue(0.94);
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }).start();
  };

  const rank = (id: string) => (ashra && ashra.dhikr.includes(id) ? ashra.dhikr.indexOf(id) : 99);
  const presets = ashra ? [...DHIKR].sort((a, b) => rank(a.id) - rank(b.id)) : DHIKR;
  const forTen = (id: string) => rank(id) < 99;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
        <T v="headlineLg">Dhikr</T>
        <Pill label={`${todayTotal(byDay).toLocaleString()} today · ${total.toLocaleString()} all`} tone="emerald" icon="fingerprint" />
      </Row>
      <Pressable accessibilityRole="button" onPress={() => router.push('/ashra')} style={({ pressed }) => [styles.tenBar, pressed && { opacity: 0.8 }]}>
        <Icon name="star-crescent" size={18} color={colors.goldBright} />
        <T v="bodySm" color={colors.text} style={{ flex: 1 }}>
          {phase ? <>Gold ones are for the <T v="bodySm" color={colors.goldBright} style={{ fontWeight: '700' }}>{phase.title.toLowerCase()}</T>. See the duas of this ten</> : 'Dhikr and duas for each ten of Ramadan'}
        </T>
        <Icon name="chevron-right" size={18} color={colors.textMuted} />
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -space.margin }} contentContainerStyle={{ gap: 8, paddingHorizontal: space.margin }}>
        {presets.map((p) => {
          const on = p.id === selected;
          return (
            <Pressable key={p.id} onPress={() => select(p.id)} style={[styles.preset, on && styles.presetOn, forTen(p.id) && !on && { borderColor: colors.goldStroke }]}>
              <T v="labelMd" color={on ? colors.onGold : forTen(p.id) ? colors.goldBright : colors.text}>{p.latin.length > 22 ? `${p.latin.slice(0, 20)}…` : p.latin}</T>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Counter */}
      <View style={styles.counter}>
        <LinearGradient colors={['#0F4A3C', '#24163C', '#1A0F2E']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill} />
        <T v="arabic" color={colors.emeraldBright} style={{ textAlign: 'center', fontSize: d.ar.length > 30 ? 22 : 30, lineHeight: d.ar.length > 30 ? 42 : 54 }}>{d.ar}</T>
        <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>{d.en} · {d.source}</T>
        <Pressable accessibilityRole="button" accessibilityLabel={`Count ${d.latin}, ${count} so far`} onPress={onTap} style={{ alignItems: 'center', marginVertical: 6 }}>
          <Animated.View style={{ transform: [{ scale: pop }] }}>
            <BreathingOrb colors={['#4EDEA3', '#06B77F']} size={170} period={5000}>
              <Ring size={170} stroke={8} value={inRound / d.target}>
                <T v="monoLg" color={colors.onGold} style={{ fontSize: 46, lineHeight: 52 }}>{inRound}</T>
                <T v="labelXs" color="rgba(0,56,36,0.8)">of {d.target}</T>
              </Ring>
            </BreathingOrb>
          </Animated.View>
        </Pressable>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="monoSm" color={colors.textMuted}>{count} today · {rounds} round{rounds === 1 ? '' : 's'}</T>
          <GhostButton label="Reset" icon="restart" onPress={() => reset()} />
        </Row>
      </View>

      {[
        { icon: 'dots-circle' as const, title: 'Tasbih beads', detail: 'Slide real beads, with their sound and feel', href: '/tasbih' as const, color: colors.gold },
        { icon: 'white-balance-sunny' as const, title: 'Morning and evening azkar', detail: 'With counts, sources and after-prayer azkar', href: '/azkar' as const, color: colors.emeraldBright },
        { icon: 'weather-night' as const, title: 'Sakinah', detail: 'Calm recitation and breathing for the night', href: '/sakinah' as const, color: colors.moon },
      ].map((x) => (
        <Card key={x.title} onPress={() => router.push(x.href)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon name={x.icon} size={24} color={x.color} />
          <View style={{ flex: 1 }}>
            <T v="headlineSm">{x.title}</T>
            <T v="bodySm" color={colors.textMuted}>{x.detail}</T>
          </View>
          <Icon name="chevron-right" size={20} color={colors.textFaint} />
        </Card>
      ))}

      <SectionHeader title="Duas" subtitle="For Ramadan and every day" right={<Pressable onPress={() => router.push('/duas')}><T v="labelMd" color={colors.gold}>All ›</T></Pressable>} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {DUA_CATEGORIES.map((c) => (
          <Pressable key={c.id} onPress={() => router.push({ pathname: '/duas', params: { cat: c.id } })} style={({ pressed }) => [styles.cat, pressed && { opacity: 0.7 }]}>
            <View style={[styles.catIcon, { backgroundColor: `${c.color}22` }]}>
              <Icon name={c.icon} size={22} color={c.color} />
            </View>
            <T v="headlineSm">{c.title}</T>
            <T v="bodySm" color={colors.textMuted}>{c.duas.length} duas</T>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  preset: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 },
  tenBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.goldStroke, backgroundColor: colors.goldSoft },
  presetOn: { backgroundColor: colors.emeraldBright, borderColor: colors.emeraldBright },
  counter: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.emeraldStroke, padding: space.md, gap: 6 },
  cat: { width: '48.5%', padding: 14, gap: 6, borderRadius: radius.lg, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  catIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
