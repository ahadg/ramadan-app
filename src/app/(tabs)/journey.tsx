// 30 Days: the whole month at a glance, in its three tens. Each day fills with
// the deeds you did; special days (Badr, the Conquest, odd nights) are marked.
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Moon } from '@/components/Moon';
import { Card, GhostButton, Icon, Pill, ProgressBar, Row, Screen, Stat, T } from '@/components/ui';
import { PHASES, SIGNIFICANCE, isOddNight, themeOf } from '@/data/ramadan';
import { useToday } from '@/lib/today';
import { journeyStreak, useRamadanDays } from '@/data/ramadanLog';
import { colors, phaseColors, radius, space } from '@/theme/tokens';

export default function Journey() {
  const { ramadan } = useToday(60000);
  const days = useRamadanDays(ramadan);
  const year = ramadan.year;
  const today = ramadan.inRamadan ? ramadan.day : 0;
  const fasts = days.filter((d) => d.deeds.fast).length;
  const prayers = today ? days.slice(0, today).reduce((a, d) => a + d.prayers.length, 0) : 0;
  const taraweeh = days.filter((d) => d.deeds.taraweeh).length;
  const streak = today ? journeyStreak(days, today) : 0;

  return (
    <Screen>
      <T v="headlineLg" style={{ marginTop: 4 }}>Ramadan {year}</T>
      <T v="bodySm" color={colors.textMuted}>{today ? `Day ${today} of 30 · ${30 - today} days left` : `Begins in ${ramadan.daysUntil} days`}</T>

      <Row gap={8}>
        <Stat label="Fasts" value={`${fasts}`} caption="of 30" icon="food-off-outline" tone="gold" />
        <Stat label="Streak" value={`${streak}`} caption="days" icon="fire" tone="emerald" />
      </Row>
      <Row gap={8}>
        <Stat label="Prayers" value={`${prayers}`} caption="of 150" icon="mosque" tone="emerald" />
        <Stat label="Taraweeh" value={`${taraweeh}`} caption="nights" icon="weather-night" tone="gold" />
      </Row>

      <Row gap={8}>
        {[
          { label: 'Fasting', href: '/fasting' as const },
          { label: 'Taraweeh', href: '/taraweeh' as const },
          { label: 'Giving', href: '/giving' as const },
        ].map((x) => <GhostButton key={x.label} label={x.label} tone="gold" onPress={() => router.push(x.href)} style={{ flex: 1 }} />)}
      </Row>

      {PHASES.map((p) => {
        const pc = phaseColors[p.id];
        const range = Array.from({ length: 10 }, (_, i) => p.days[0] + i);
        const avg = range.reduce((a, d) => a + days[d - 1].share, 0) / 10;
        return (
          <Card key={p.id} style={{ borderColor: `${pc.main}55`, gap: 12 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <T v="labelXs" color={pc.main}>Days {p.days[0]}–{p.days[1]} · {p.meaning}</T>
                <T v="headlineMd">{p.title}</T>
              </View>
              <T v="arabic" color={pc.main} style={{ fontSize: 26 }}>{p.arabic}</T>
            </Row>
            <T v="bodySm" color={colors.textMuted}>{p.focus}</T>
            <View style={styles.grid}>
              {range.map((d) => {
                const score = days[d - 1].share;
                const isToday = d === today;
                const future = today > 0 && d > today;
                const special = SIGNIFICANCE[d]?.some((s) => s.kind === 'event');
                const odd = isOddNight(d);
                return (
                  <Pressable
                    key={d}
                    accessibilityLabel={`Day ${d}, ${themeOf(d).theme}${odd ? ', odd night' : ''}`}
                    onPress={() => router.push({ pathname: '/day/[n]', params: { n: String(d) } })}
                    style={[styles.cell, { opacity: future ? 0.55 : 1 }, isToday && { borderColor: colors.goldBright, borderWidth: 2 }]}
                  >
                    <View style={[styles.fill, { height: `${Math.round(score * 100)}%`, backgroundColor: pc.soft }]} />
                    <Moon day={d} size={18} glow={false} />
                    <T v="monoSm" color={isToday ? colors.goldBright : colors.text} style={{ fontSize: 13 }}>{d}</T>
                    {odd ? <View style={styles.star}><Icon name="star-four-points" size={10} color={colors.gold} /></View> : null}
                    {special ? <View style={[styles.star, { left: 4, right: undefined }]}><View style={styles.dot} /></View> : null}
                  </Pressable>
                );
              })}
            </View>
            <Row gap={8}>
              <View style={{ flex: 1 }}>
                <ProgressBar value={avg} tone={p.id === 'maghfirah' ? 'emerald' : 'gold'} />
              </View>
              <T v="monoSm" color={colors.textMuted}>{Math.round(avg * 100)}%</T>
            </Row>
          </Card>
        );
      })}

      <Row gap={12} style={{ flexWrap: 'wrap' }}>
        <Row gap={4}><Icon name="star-four-points" size={12} color={colors.gold} /><T v="bodySm" color={colors.textMuted}>Odd night (Laylat al-Qadr?)</T></Row>
        <Row gap={4}><View style={styles.dot} /><T v="bodySm" color={colors.textMuted}>Historic day</T></Row>
      </Row>
      <Pill label="The ‘three tens’ framing is a popular reflection; its hadith is weak" tone="neutral" icon="information-outline" />
      <View style={{ height: space.sm }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '18%', aspectRatio: 0.9, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 2, overflow: 'hidden', backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  fill: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  star: { position: 'absolute', top: 4, right: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.moon },
});
