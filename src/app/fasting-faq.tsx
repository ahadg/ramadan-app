// "Does this break my fast?": the common questions of Ramadan, each with a
// short answer and its source. Where scholars differ the app says so and sends
// people to a scholar, instead of choosing for them.
// REVIEW: have a scholar check every answer before release.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppHeader, Chip, GhostButton, Icon, type IconName, Row, Screen, T } from '@/components/ui';
import { colors, fonts, radius } from '@/theme/tokens';

type Verdict = 'fine' | 'breaks' | 'excused' | 'differ';
type Q = { q: string; a: string; source?: string; verdict: Verdict; icon: IconName };

const VERDICT: Record<Verdict, { label: string; color: string; icon: IconName }> = {
  fine: { label: 'Doesn’t break it', color: colors.emeraldBright, icon: 'check-circle' },
  breaks: { label: 'Breaks it', color: colors.ember, icon: 'close-circle' },
  excused: { label: 'Allowed not to fast', color: colors.moon, icon: 'account-heart' },
  differ: { label: 'Scholars differ', color: colors.gold, icon: 'scale-balance' },
};

const QUESTIONS: Q[] = [
  { verdict: 'fine', icon: 'food-apple-outline', q: 'I ate or drank by mistake', a: 'Your fast is fine. Finish it: it was Allah who fed you and gave you drink.', source: 'Bukhari 1933, Muslim 1155' },
  { verdict: 'fine', icon: 'shower-head', q: 'I woke up needing ghusl after Fajr', a: 'Your fast is valid. The Prophet ﷺ would sometimes wake in that state in Ramadan, do ghusl and fast.', source: 'Bukhari 1925–1926' },
  { verdict: 'fine', icon: 'emoticon-sick-outline', q: 'I vomited without meaning to', a: 'It does not break the fast. Vomiting on purpose does, and that day is made up.', source: 'Abu Dawud 2380, Tirmidhi 720' },
  { verdict: 'fine', icon: 'water-outline', q: 'Rinsing my mouth and nose in wudu', a: 'Do it, but gently: “Sniff water deeply, unless you are fasting.” If water goes down by accident, the fast is fine.', source: 'Abu Dawud 2366' },
  { verdict: 'fine', icon: 'pool', q: 'A shower or pouring water to cool down', a: 'Allowed. The Prophet ﷺ poured water over his head from thirst or heat while fasting.', source: 'Abu Dawud 2365' },
  { verdict: 'fine', icon: 'toothbrush', q: 'Using a miswak', a: 'Allowed at any time of the day. The Companions saw the Prophet ﷺ use it while fasting.', source: 'Bukhari, Book of Fasting (chapter on siwak)' },
  { verdict: 'fine', icon: 'silverware-spoon', q: 'Tasting food while cooking', a: 'Allowed when needed, as long as nothing is swallowed. Spit it out.', source: 'Ibn ‘Abbas, in Bukhari, Book of Fasting' },
  { verdict: 'fine', icon: 'heart-outline', q: 'Kissing or hugging my spouse', a: 'The Prophet ﷺ would kiss while fasting, and he had the most control of himself. Avoid it if you fear going further.', source: 'Bukhari 1927' },
  { verdict: 'fine', icon: 'head-heart-outline', q: 'I forgot to say my intention', a: 'The intention is in the heart. Waking for suhoor to fast is an intention. For Ramadan, make it before Fajr.', source: 'Abu Dawud 2454, Bukhari 1' },
  { verdict: 'breaks', icon: 'food-off-outline', q: 'Eating or drinking on purpose', a: 'Breaks the fast. Repent, keep from food for the rest of the day, and make that day up.', source: 'Al-Baqarah 2:187' },
  { verdict: 'breaks', icon: 'bed-outline', q: 'Intercourse during the day', a: 'Breaks the fast and is a serious sin. The day is made up, with an expiation: freeing a slave, else two months of fasting in a row, else feeding sixty poor people.', source: 'Bukhari 1936' },
  { verdict: 'excused', icon: 'water-alert-outline', q: 'Periods or bleeding after childbirth', a: 'Do not fast during them, and make up the days later. Prayers are not made up.', source: 'Bukhari 1951, Muslim 335' },
  { verdict: 'excused', icon: 'airplane', q: 'Travelling', a: 'A traveller may break the fast and make up the days later. Fasting is also allowed if it is easy for you.', source: 'Al-Baqarah 2:184–185, Muslim 1121' },
  { verdict: 'excused', icon: 'thermometer', q: 'Being ill', a: 'If fasting would harm you or slow your recovery, do not fast. Make the days up when you are well.', source: 'Al-Baqarah 2:184' },
  { verdict: 'excused', icon: 'human-cane', q: 'Too old or ill to ever fast', a: 'Feed one poor person for each day missed (fidyah) instead of fasting.', source: 'Al-Baqarah 2:184, Bukhari 4505' },
  { verdict: 'differ', icon: 'human-pregnant', q: 'Pregnant or breastfeeding', a: 'If you fear for yourself or the baby, you may not fast. Scholars differ on whether you make the days up, pay fidyah, or both. Ask a scholar for your case.', source: 'Abu Dawud 2408, Tirmidhi 715' },
  { verdict: 'differ', icon: 'needle', q: 'Injections, blood tests, eye or ear drops', a: 'Many scholars say non-nourishing injections, blood tests and eye drops don’t break the fast. Nourishing drips do. Ask a scholar about your treatment.' },
  { verdict: 'differ', icon: 'lungs', q: 'Asthma inhaler', a: 'Many scholars allow an inhaler when needed; others say make the day up. Your health comes first. Ask a scholar.' },
  { verdict: 'differ', icon: 'toothbrush-paste', q: 'Toothpaste', a: 'Many scholars allow it if nothing is swallowed; others advise brushing before Fajr and using a miswak in the day to be safe.' },
];

const FILTERS: (Verdict | 'all')[] = ['all', 'fine', 'breaks', 'excused', 'differ'];

export default function FastingFaq() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Verdict | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUESTIONS.filter((x) => (filter === 'all' || x.verdict === filter) && (!q || `${x.q} ${x.a}`.toLowerCase().includes(q)));
  }, [query, filter]);

  return (
    <Screen>
      <AppHeader back subtitle="Does this break my fast?" />
      <View style={styles.search}>
        <Icon name="magnify" size={20} color={colors.textMuted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search: miswak, travel, inhaler…" placeholderTextColor={colors.textFaint} style={styles.input} accessibilityLabel="Search the questions" />
      </View>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {FILTERS.map((f) => <Chip key={f} label={f === 'all' ? 'All' : VERDICT[f].label} active={filter === f} onPress={() => setFilter(f)} />)}
      </Row>

      {list.map((x) => {
        const v = VERDICT[x.verdict];
        const on = open === x.q;
        return (
          <Pressable
            key={x.q}
            accessibilityRole="button"
            accessibilityState={{ expanded: on }}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setOpen(on ? null : x.q);
            }}
            style={[styles.item, on && { borderColor: v.color + '66' }]}
          >
            <Row gap={12}>
              <View style={[styles.icon, { backgroundColor: v.color + '22' }]}>
                <Icon name={x.icon} size={20} color={v.color} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="headlineSm" style={{ fontSize: 15 }}>{x.q}</T>
                <Row gap={4}>
                  <Icon name={v.icon} size={13} color={v.color} />
                  <T v="labelMd" color={v.color} style={{ fontSize: 12 }}>{v.label}</T>
                </Row>
              </View>
              <Icon name={on ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
            </Row>
            {on ? (
              <View style={{ gap: 6, paddingLeft: 52 }}>
                <T v="bodyMd">{x.a}</T>
                {x.source ? <T v="labelXs" color={colors.textFaint} style={{ textTransform: 'none' }}>{x.source}</T> : null}
              </View>
            ) : null}
          </Pressable>
        );
      })}
      {list.length === 0 ? <T v="bodyMd" color={colors.textMuted} style={{ textAlign: 'center' }}>Nothing found. Ask your local imam.</T> : null}

      <GhostButton label="Fasts to make up" icon="calendar-check-outline" tone="gold" onPress={() => router.push('/fasting')} />
      <T v="bodySm" color={colors.textFaint} style={{ textAlign: 'center' }}>Short answers for common cases, with their sources. For your own situation, ask a scholar you trust.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 },
  input: { flex: 1, color: colors.text, fontFamily: fonts.semibold, fontSize: 15, paddingVertical: 12 },
  item: { gap: 10, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStroke, backgroundColor: colors.glass1 },
  icon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
