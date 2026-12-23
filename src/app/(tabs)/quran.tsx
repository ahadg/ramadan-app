// Quran: your Ramadan khatam (1–3 completions, adaptive daily portion), a juz
// map that opens when tapped, and every surah to open in the reader. The
// reciter is chosen in the settings (gear).
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Stars } from '@/components/Ambient';
import { ReaderSettingsSheet } from '@/components/ReaderSettings';
import { Card, Chip, Enter, GhostButton, GoldButton, Icon, IconButton, Pill, ProgressBar, Ring, Row, Screen, SectionHeader, T } from '@/components/ui';
import { useDevotion } from '@/data/DevotionContext';
import { useHifz } from '@/data/hifz';
import { useQuranSetup } from '@/data/quranSetup';
import { FINISH_NIGHTS, useRamadanKhatam } from '@/data/ramadanKhatam';
import { JUZ, SURAHS, TOTAL_PAGES } from '@/data/quran';
import { useToday } from '@/lib/today';
import { colors, fonts, radius, space } from '@/theme/tokens';

export default function QuranTab() {
  const { ramadan } = useToday(60000);
  const d = useDevotion();
  const k = useRamadanKhatam(ramadan);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'surah' | 'juz' | 'saved'>('surah');
  const [settings, setSettings] = useState(false);
  // Reading reminders are planned again on each visit.
  useEffect(() => {
    const go = () => void useQuranSetup.getState().replan();
    if (useQuranSetup.persist.hasHydrated()) return go();
    return useQuranSetup.persist.onFinishHydration(go);
  }, []);
  const list = useMemo(() => {
    const x = q.trim().toLowerCase();
    return x ? SURAHS.filter((s) => s.name.toLowerCase().includes(x) || String(s.n) === x || s.ar.includes(q.trim())) : SURAHS;
  }, [q]);
  const read = k.plan?.pagesRead ?? 0;

  return (
    <Screen>
      <ReaderSettingsSheet scope="quran" visible={settings} onClose={() => setSettings(false)} />
      <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
        <T v="headlineLg" style={{ flex: 1 }}>The month of the Quran</T>
        <IconButton icon="cog-outline" label="Reader settings" color={colors.gold} onPress={() => setSettings(true)} />
      </Row>
      <T v="bodySm" color={colors.textMuted}>“The month of Ramadan in which the Quran was revealed.” Al-Baqarah 2:185</T>

      <Enter><KhatamHero k={k} inRamadan={ramadan.inRamadan} /></Enter>

      {d.lastRead ? (
        <Card onPress={() => openAt(d.lastRead!.surah, d.lastRead!.ayah)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon name="bookmark-outline" size={24} color={colors.gold} />
          <View style={{ flex: 1 }}>
            <T v="labelXs" color={colors.textMuted}>Last read</T>
            <T v="headlineSm">{SURAHS[d.lastRead.surah - 1].name} {d.lastRead.surah}:{d.lastRead.ayah}</T>
          </View>
          <T v="labelMd" color={colors.gold}>Continue ›</T>
        </Card>
      ) : null}

      <JuzMap read={read} reading={!!k.plan} />

      {/* Together khatam */}
      <Card variant="emerald" onPress={() => router.push('/family')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
        <Icon name="account-group" size={24} color={colors.emeraldBright} />
        <View style={{ flex: 1 }}>
          <T v="headlineSm">Together khatam</T>
          <T v="bodySm" color={colors.textMuted}>Split the 30 juz with your family.</T>
        </View>
        <Icon name="chevron-right" size={20} color={colors.emeraldBright} />
      </Card>

      {/* Index */}
      <Row style={{ justifyContent: 'space-between', marginTop: space.sm }}>
        <T v="headlineSm">Read</T>
        <Row gap={6}>
          <Chip label="Surah" active={tab === 'surah'} onPress={() => setTab('surah')} />
          <Chip label="Juz" active={tab === 'juz'} onPress={() => setTab('juz')} />
          <Chip label="Saved" active={tab === 'saved'} onPress={() => setTab('saved')} />
        </Row>
      </Row>
      {tab === 'surah' ? (
        <>
          <View style={styles.search}>
            <Icon name="magnify" size={18} color={colors.textMuted} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search surah" placeholderTextColor={colors.textFaint} style={styles.searchInput} />
          </View>
          {list.map((x) => <SurahRow key={x.n} n={x.n} />)}
        </>
      ) : tab === 'saved' ? (
        <Saved />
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

/** Where you are in the 30 juz: one line that opens into the full map. */
function JuzMap({ read, reading }: { read: number; reading: boolean }) {
  const [open, setOpen] = useState(false);
  const doneCount = JUZ.filter((j) => read >= (j.n < 30 ? JUZ[j.n].page - 1 : TOTAL_PAGES)).length;
  const now = JUZ.find((j) => read + 1 >= j.page && read + 1 <= (j.n < 30 ? JUZ[j.n].page - 1 : TOTAL_PAGES));
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => !o);
  };
  return (
    <Card style={{ gap: 12, paddingVertical: 12 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`Juz map, ${doneCount} of 30 read`} onPress={toggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={styles.num}><Icon name="view-grid-outline" size={18} color={colors.gold} /></View>
        <View style={{ flex: 1 }}>
          <T v="headlineSm">Juz map</T>
          <T v="bodySm" color={colors.textMuted}>{doneCount} of 30 read{reading && now ? ` · now in Juz ${now.n}` : ''}</T>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={22} color={colors.gold} />
      </Pressable>
      {open ? (
        <View style={styles.juzGrid}>
          {JUZ.map((j) => {
            const end = j.n < 30 ? JUZ[j.n].page - 1 : TOTAL_PAGES;
            const done = read >= end;
            const current = reading && !done && read + 1 >= j.page && read + 1 <= end;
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
      ) : null}
    </Card>
  );
}

const openAt = (surah: number, ayah?: number) => router.push({ pathname: '/quran/[surah]', params: { surah: String(surah), ...(ayah ? { ayah: String(ayah) } : {}) } });

function SurahRow({ n }: { n: number }) {
  const x = SURAHS[n - 1];
  const learned = useHifz((h) => h.memorised[n]?.length ?? 0);
  return (
    <Pressable accessibilityRole="button" onPress={() => openAt(n)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      <View style={styles.num}>
        <T v="monoSm" color={colors.gold}>{n}</T>
      </View>
      <View style={{ flex: 1 }}>
        <T v="headlineSm">{x.name}</T>
        <T v="bodySm" color={colors.textMuted}>
          {x.type} · {x.ayahs} ayat · Juz {x.juz}
          {learned ? <T v="bodySm" color={colors.emeraldBright}>{learned === x.ayahs ? ' · Memorised' : ` · ${learned} memorised`}</T> : null}
        </T>
      </View>
      <T v="arabic" color={colors.goldBright} style={{ fontSize: 20, lineHeight: 34 }}>{x.ar}</T>
    </Pressable>
  );
}

/** Bookmarked ayat and favourite surahs. */
function Saved() {
  const d = useDevotion();
  return (
    <>
      {d.bookmarks.map((b) => (
        <Pressable key={`${b.surah}:${b.ayah}`} accessibilityRole="button" onPress={() => openAt(b.surah, b.ayah)} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
          <View style={styles.num}><Icon name="bookmark" size={18} color={colors.emeraldBright} /></View>
          <T v="headlineSm" style={{ flex: 1 }}>{SURAHS[b.surah - 1].name} {b.surah}:{b.ayah}</T>
          <Icon name="chevron-right" size={18} color={colors.textFaint} />
        </Pressable>
      ))}
      {d.favoriteSurahs.map((n) => <SurahRow key={n} n={n} />)}
      <T v="bodySm" color={colors.textMuted}>Bookmark an ayah, or tap the star in a surah, to keep it here.</T>
    </>
  );
}

/** Choose how many khatams and by which night, then follow today's portion. */
function KhatamHero({ k, inRamadan }: { k: ReturnType<typeof useRamadanKhatam>; inRamadan: boolean }) {
  const d = useDevotion();
  const [editing, setEditing] = useState(false);
  const [goal, setGoal] = useState(k.goal);
  const [night, setNight] = useState(k.finishBy);
  const s = k.st;
  const choosing = inRamadan && (!k.active || editing || !k.plan);

  let body;
  if (choosing) {
    body = (
      <>
        <T v="headlineMd">{editing ? 'Change my khatam' : 'Plan my Ramadan khatam'}</T>
        <T v="labelXs" color={colors.textMuted}>How many times</T>
        <Row gap={8}>{[1, 2, 3].map((g) => <Chip key={g} label={`${g}×`} active={goal === g} onPress={() => setGoal(g)} />)}</Row>
        <T v="labelXs" color={colors.textMuted}>Finish before</T>
        <Row gap={8}>{FINISH_NIGHTS.map((n) => <Chip key={n} label={`Night ${n}`} active={night === n} onPress={() => setNight(n)} />)}</Row>
        {editing ? null : <T v="bodyMd" color={colors.goldBright}>About {k.pagesADay(goal, night)} pages a day, {Math.ceil(k.pagesADay(goal, night) / 5)} after each prayer</T>}
        {editing && k.plan ? (
          <GoldButton label="Save" icon="check" onPress={() => { k.change(goal, night); setEditing(false); }} />
        ) : (
          <>
            <GoldButton label="Start my khatam" icon="book-open-page-variant" onPress={() => { k.start(goal, night); setEditing(false); }} />
            {s && !s.done && k.plan && k.plan.pagesRead > 0 ? <GhostButton label={`Continue from page ${s.page} instead`} tone="gold" onPress={() => { k.adopt(night); setEditing(false); }} /> : null}
          </>
        )}
      </>
    );
  } else if (!s || !k.plan) {
    body = (
      <>
        <T v="headlineMd">Warm up before Ramadan</T>
        <T v="bodySm" color={colors.textMuted}>Start a gentle plan now. When Ramadan begins you can continue it or start fresh.</T>
        <GoldButton label="Choose a plan" icon="book-open-page-variant" onPress={() => router.push('/quran/khatam')} />
      </>
    );
  } else if (s.done) {
    body = (
      <>
        <Icon name="check-decagram" size={40} color={colors.emeraldBright} />
        <T v="headlineMd">{k.active && !k.allDone ? `Khatam ${k.finished} of ${k.goal} complete` : 'Khatam complete'}</T>
        <T v="bodySm" color={colors.textMuted}>Alhamdulillah. May Allah accept it from you and make the Quran a light for you.</T>
        {k.active && !k.allDone ? <GoldButton label="Start the next one" icon="restart" onPress={k.nextRound} /> : <GhostButton label="Plan another" tone="gold" onPress={() => (inRamadan ? setEditing(true) : router.push('/quran/khatam'))} />}
      </>
    );
  } else {
    body = (
      <>
        <Row gap={16}>
          <Ring size={110} stroke={10} value={k.progress}>
            <T v="monoLg" color={colors.goldBright} style={{ fontSize: 24 }}>{Math.round(k.progress * 100)}%</T>
            <T v="labelXs" color={colors.textMuted}>{k.goal > 1 ? `${k.finished + 1} of ${k.goal}` : 'khatam'}</T>
          </Ring>
          <View style={{ flex: 1, gap: 4 }}>
            <T v="labelXs" color={colors.gold}>Today’s portion</T>
            <Row gap={4} style={{ alignItems: 'flex-end' }}>
              <T v="monoLg">{s.readToday}</T>
              <T v="bodyMd" color={colors.textMuted} style={{ marginBottom: 3 }}>of {s.target} pages</T>
            </Row>
            <ProgressBar value={s.target ? s.readToday / s.target : 1} />
            <T v="bodySm" color={colors.textMuted}>Juz {s.juz}, page {s.page}{k.minutesLeft ? ` · about ${k.minutesLeft} min left` : ' · done for today'}</T>
          </View>
        </Row>
        <GoldButton label="Continue reading" icon="book-open-page-variant" onPress={() => k.resume && openAt(k.resume.surah, k.resume.ayah)} />
        <T v="bodySm" color={colors.textMuted}>Read in a printed mushaf? Add your pages:</T>
        <Row gap={6}>
          {[1, 4, 10, 20].map((n) => <GhostButton key={n} label={`+${n}`} onPress={() => d.logPages(n)} style={{ flex: 1 }} />)}
          <GhostButton label="−1" onPress={() => d.logPages(-1)} style={{ flex: 1 }} />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          {k.active ? (
            <Pressable accessibilityRole="button" hitSlop={8} onPress={() => { setGoal(k.goal); setNight(k.finishBy); setEditing(true); }}>
              <T v="labelMd" color={colors.gold}>{k.goal}× before night {k.finishBy} · change</T>
            </Pressable>
          ) : <View />}
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push('/quran/khatam')}>
            <T v="labelMd" color={colors.gold}>Week and reminders ›</T>
          </Pressable>
        </Row>
      </>
    );
  }
  return (
    <View style={styles.hero}>
      <LinearGradient colors={['#7A4B12', '#4A2F6B', '#1A2150']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Stars count={10} />
      {body}
    </View>
  );
}

/** One juz a night is a common Taraweeh pace; mark the matching night. */
function ramadanJuzTag(n: number) {
  return <Pill label={`Night ${n}`} tone={n >= 21 && n % 2 === 1 ? 'gold' : 'neutral'} />;
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.goldStroke, padding: space.md, gap: 12 },
  juzGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  juz: { width: '14.6%', height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 44, borderRadius: radius.full, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  searchInput: { flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.glassStroke },
  num: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.goldStroke },
});
