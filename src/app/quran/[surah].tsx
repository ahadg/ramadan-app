// Quran reader: Arabic (Tanzil Uthmani) with an optional English meaning.
// Tap an ayah to mark "read to here", which moves your khatam forward, or to
// claim the juz in a circle.
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { AppHeader, Chip, GoldButton, Icon, IconButton, Pill, Row, Screen, T } from '@/components/ui';
import { SURAHS, TOTAL_PAGES } from '@/data/quran';
import { QURAN_TEXT_CREDIT, getAyahs, type Ayah } from '@/lib/quranText';
import { useKhatam } from '@/store/khatam';
import { colors, radius, space } from '@/theme/tokens';

const BISMILLAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export default function Reader() {
  const params = useLocalSearchParams<{ surah: string; ayah?: string }>();
  const n = Math.max(1, Math.min(114, Number(params.surah) || 1));
  const startAyah = Number(params.ayah) || 1;
  const surah = SURAHS[n - 1];
  const ayahs = useMemo(() => getAyahs(n), [n]);
  const [showEn, setShowEn] = useState(true);
  const [selected, setSelected] = useState<Ayah | null>(null);
  const k = useKhatam();
  const listRef = useRef<FlatList<Ayah>>(null);
  const markedPage = k.pagesRead % TOTAL_PAGES;

  const go = (to: number) => router.replace({ pathname: '/quran/[surah]', params: { surah: String(to) } });

  return (
    <Screen scroll={false} padded={false}>
      <View style={{ paddingHorizontal: space.margin }}>
        <AppHeader
          back
          subtitle={surah.name}
          right={<IconButton icon={showEn ? 'translate' : 'translate-off'} label="Toggle translation" onPress={() => setShowEn((v) => !v)} />}
        />
      </View>
      <FlatList
        ref={listRef}
        data={ayahs}
        keyExtractor={(a) => String(a.n)}
        initialScrollIndex={Math.min(ayahs.length - 1, Math.max(0, startAyah - 1))}
        onScrollToIndexFailed={(e) => setTimeout(() => listRef.current?.scrollToIndex({ index: e.index, animated: false }), 200)}
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: 140, gap: 2 }}
        ListHeaderComponent={
          <View style={styles.head}>
            <T v="arabic" color={colors.goldBright} style={{ fontSize: 34, lineHeight: 56 }}>{surah.ar}</T>
            <T v="labelMd" color={colors.textMuted}>{surah.type} · {surah.ayahs} ayat · Juz {surah.juz}</T>
            {n !== 1 && n !== 9 ? <T v="quran" color={colors.text} style={{ marginTop: 8, textAlign: 'center' }}>{BISMILLAH}</T> : null}
          </View>
        }
        renderItem={({ item }) => {
          const read = item.page <= markedPage;
          const sel = selected?.n === item.n;
          return (
            <Pressable onPress={() => setSelected(sel ? null : item)} style={[styles.ayah, sel && styles.ayahSel]}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Row gap={6}>
                  <View style={[styles.badge, read && { borderColor: colors.emeraldStroke }]}>
                    <T v="monoSm" color={read ? colors.emeraldBright : colors.gold} style={{ fontSize: 11 }}>{item.n}</T>
                  </View>
                  {item.sajda ? <Pill label="Sajdah" tone="gold" /> : null}
                </Row>
                <T v="monoSm" color={colors.textFaint}>p.{item.page} · juz {item.juz}</T>
              </Row>
              <T v="quran" color={colors.text} style={{ textAlign: 'right', writingDirection: 'rtl' }}>{item.ar}</T>
              {showEn ? <T v="bodyMd" color={colors.textMuted}>{item.en}</T> : null}
            </Pressable>
          );
        }}
        ListFooterComponent={
          <View style={{ gap: 12, marginTop: 16 }}>
            <Row gap={8}>
              {n > 1 ? <Chip label={`‹ ${SURAHS[n - 2].name}`} onPress={() => go(n - 1)} /> : null}
              <View style={{ flex: 1 }} />
              {n < 114 ? <Chip label={`${SURAHS[n].name} ›`} onPress={() => go(n + 1)} /> : null}
            </Row>
            <T v="bodySm" color={colors.textFaint}>{QURAN_TEXT_CREDIT}</T>
          </View>
        }
      />
      {selected ? (
        <View style={styles.bar}>
          <Row gap={8} style={{ flex: 1 }}>
            <Icon name="bookmark-check-outline" size={20} color={colors.gold} />
            <T v="bodySm" color={colors.text} style={{ flex: 1 }}>{surah.name} {n}:{selected.n} · page {selected.page}</T>
          </Row>
          <GoldButton
            label="Read to here"
            icon="check"
            onPress={() => {
              k.readTo(selected.page, { surah: n, ayah: Math.min(surah.ayahs, selected.n + 1) });
              setSelected(null);
            }}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', paddingVertical: space.lg, gap: 2 },
  ayah: { paddingVertical: 14, paddingHorizontal: 10, gap: 8, borderRadius: radius.lg, borderBottomWidth: 1, borderBottomColor: colors.glassStroke },
  ayahSel: { backgroundColor: colors.goldSoft, borderColor: colors.goldStroke, borderWidth: 1 },
  badge: { minWidth: 28, height: 28, paddingHorizontal: 4, borderRadius: 14, borderWidth: 1, borderColor: colors.goldStroke, alignItems: 'center', justifyContent: 'center' },
  bar: { position: 'absolute', left: space.margin, right: space.margin, bottom: 28, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: radius.xl, backgroundColor: colors.surfaceHigh, borderWidth: 1, borderColor: colors.goldStroke },
});
