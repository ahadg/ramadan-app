// Quran: your Ramadan khatam (1–3 completions, adaptive daily portion), a juz
// map of where you are, and every surah to open in the reader.
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Stars } from '@/components/Ambient';
import { Card, Chip, GhostButton, GoldButton, Icon, Pill, ProgressBar, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { JUZ, SURAHS, TOTAL_PAGES } from '@/data/quran';
import { pageStart } from '@/lib/quranText';
import { useToday } from '@/lib/today';
import { khatamStatus, useKhatam } from '@/store/khatam';
import { colors, fonts, radius, space } from '@/theme/tokens';

export default function QuranTab() {
  const { ramadan } = useToday(60000);
  const day = ramadan.inRamadan ? ramadan.day : 1;
  const k = useKhatam();
  const s = khatamStatus(k, day);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'surah' | 'juz'>('surah');
  const list = useMemo(() => {
    const x = q.trim().toLowerCase();
    return x ? SURAHS.filter((s) => s.name.toLowerCase().includes(x) || String(s.n) === x || s.ar.includes(q.trim())) : SURAHS;
  }, [q]);
  const pageInRound = k.pagesRead % TOTAL_PAGES;

  const resume = () => {
    const at = k.at ?? pageStart(s.page);
    router.push({ pathname: '/quran/[surah]', params: { surah: String(at.surah), ayah: String(at.ayah) } });
  };

  return (
    <Screen>
      <T v="headlineLg" style={{ marginTop: 4 }}>The Month of the Quran</T>
      <T v="bodySm" color={colors.textMuted}>“The month of Ramadan in which the Quran was revealed.” Al-Baqarah 2:185</T>

      {/* Khatam hero */}
      <View style={styles.hero}>
        <LinearGradient colors={['#4A3A10', '#1E1B33', '#0D1227']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Stars count={10} />
        <Row gap={16}>
          <Ring size={110} stroke={10} value={s.progress}>
            <T v="monoLg" color={colors.goldBright} style={{ fontSize: 24 }}>{Math.round(s.progress * 100)}%</T>
            <T v="labelXs" color={colors.textMuted}>{k.goal > 1 ? `round ${s.round}/${k.goal}` : 'khatam'}</T>
          </Ring>
          <View style={{ flex: 1, gap: 4 }}>
            <T v="labelXs" color={colors.gold}>Today’s portion</T>
            <Row gap={4} style={{ alignItems: 'flex-end' }}>
              <T v="monoLg" color={colors.text}>{s.readToday}</T>
              <T v="bodyMd" color={colors.textMuted} style={{ marginBottom: 3 }}>/ {s.target} pages</T>
            </Row>
            <ProgressBar value={s.target ? s.readToday / s.target : 1} />
            <T v="bodySm" color={colors.textMuted}>{s.done ? 'All done. Allahumma taqabbal!' : `Next: Juz ${s.juz}, page ${s.page} · ~${s.minutesToday} min left today`}</T>
          </View>
        </Row>
        <Row gap={8}>
          <GoldButton label={k.pagesRead ? 'Continue reading' : 'Start khatam'} icon="book-open-page-variant" onPress={resume} style={{ flex: 1 }} />
        </Row>
        <Row gap={8}>
          {[1, 5, 10, 20].map((n) => (
            <GhostButton key={n} label={`+${n}`} onPress={() => k.addPages(n)} style={{ flex: 1 }} />
          ))}
          <GhostButton label="−1" onPress={() => k.addPages(-1)} style={{ flex: 1 }} />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="labelXs" color={colors.textMuted}>Khatams this Ramadan</T>
          <Row gap={6}>
            {[1, 2, 3].map((g) => (
              <Chip key={g} label={`${g}×`} active={k.goal === g} onPress={() => k.setGoal(g)} />
            ))}
          </Row>
        </Row>
      </View>

      {/* Juz map */}
      <SectionHeader title="Juz map" subtitle={`${Math.floor(pageInRound / 20.13)} of 30 juz in this round`} />
      <View style={styles.juzGrid}>
        {JUZ.map((j) => {
          const end = j.n < 30 ? JUZ[j.n].page - 1 : TOTAL_PAGES;
          const done = pageInRound >= end || (s.done && k.pagesRead > 0);
          const current = !done && pageInRound + 1 >= j.page && pageInRound + 1 <= end;
          return (
            <Pressable
              key={j.n}
              accessibilityLabel={`Juz ${j.n}${done ? ', read' : current ? ', reading' : ''}`}
              onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(j.surah), ayah: String(j.ayah) } })}
              style={[styles.juz, done && { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldStroke }, current && { backgroundColor: colors.goldSoft, borderColor: colors.gold }]}
            >
              <T v="monoSm" color={done ? colors.emeraldBright : current ? colors.goldBright : colors.textMuted} style={{ fontSize: 13 }}>{j.n}</T>
            </Pressable>
          );
        })}
      </View>

      {/* Group khatam teaser */}
      <Card variant="emerald" onPress={() => router.navigate('/circles')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name="account-group" size={26} color={colors.emeraldBright} />
        <View style={{ flex: 1 }}>
          <T v="headlineSm">Finish the Quran together</T>
          <T v="bodySm" color={colors.textMuted}>Split the 30 juz with family or friends in a khatam circle.</T>
        </View>
        <Icon name="chevron-right" size={20} color={colors.emeraldBright} />
      </Card>

      {/* Index */}
      <Row style={{ justifyContent: 'space-between', marginTop: space.sm }}>
        <T v="headlineSm">Read</T>
        <Row gap={6}>
          <Chip label="Surah" active={tab === 'surah'} onPress={() => setTab('surah')} />
          <Chip label="Juz" active={tab === 'juz'} onPress={() => setTab('juz')} />
        </Row>
      </Row>
      {tab === 'surah' ? (
        <>
          <View style={styles.search}>
            <Icon name="magnify" size={18} color={colors.textMuted} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search surah" placeholderTextColor={colors.textFaint} style={styles.searchInput} />
          </View>
          {list.map((x) => (
            <Pressable key={x.n} onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(x.n) } })} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
              <View style={styles.num}>
                <T v="monoSm" color={colors.gold}>{x.n}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T v="headlineSm">{x.name}</T>
                <T v="bodySm" color={colors.textMuted}>{x.type} · {x.ayahs} ayat · Juz {x.juz}</T>
              </View>
              <T v="arabic" color={colors.goldBright} style={{ fontSize: 20, lineHeight: 34 }}>{x.ar}</T>
            </Pressable>
          ))}
        </>
      ) : (
        JUZ.map((j) => (
          <Pressable key={j.n} onPress={() => router.push({ pathname: '/quran/[surah]', params: { surah: String(j.surah), ayah: String(j.ayah) } })} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
            <View style={styles.num}>
              <T v="monoSm" color={colors.gold}>{j.n}</T>
            </View>
            <View style={{ flex: 1 }}>
              <T v="headlineSm">Juz {j.n}</T>
              <T v="bodySm" color={colors.textMuted}>Starts {SURAHS[j.surah - 1].name} {j.surah}:{j.ayah} · page {j.page}</T>
            </View>
            {ramadanJuzTag(j.n)}
          </Pressable>
        ))
      )}
    </Screen>
  );
}

/** One juz a night is a common Taraweeh pace; mark the matching night. */
function ramadanJuzTag(n: number) {
  return <Pill label={`Night ${n}`} tone={n >= 21 && n % 2 === 1 ? 'gold' : 'neutral'} />;
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.goldStroke, padding: space.md, gap: 12 },
  juzGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  juz: { width: '14.8%', aspectRatio: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 44, borderRadius: radius.full, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  searchInput: { flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.glassStroke },
  num: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.goldStroke },
});
