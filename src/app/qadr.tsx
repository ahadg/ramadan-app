// The last ten nights: which night is tonight, a plan for the night, the Qadr
// dua with a counter, and the signs of Laylat al-Qadr from the hadith.
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Pressable, StyleSheet, View } from 'react-native';
import { Stars } from '@/components/Ambient';
import { AppHeader, Card, GhostButton, GoldButton, Icon, type IconName, Pill, Row, Screen, SectionHeader, T } from '@/components/ui';
import { QADR_DUA, isOddNight } from '@/data/ramadan';
import { fmtTime } from '@/lib/prayerTimes';
import { dateKey, ramadanKey, useToday } from '@/lib/today';
import { useDevotion } from '@/data/DevotionContext';
import { useDhikr } from '@/store/dhikr';
import { trackKey, useTracker } from '@/store/tracker';
import { colors, radius, space } from '@/theme/tokens';

/** What was ticked on each of the last ten nights. */
const useQadrPlan = create<{ nights: Record<string, Record<string, boolean>>; toggle: (night: string, id: string) => void }>()(
  persist((set) => ({ nights: {}, toggle: (n, id) => set((s) => ({ nights: { ...s.nights, [n]: { ...s.nights[n], [id]: !s.nights[n]?.[id] } } })) }), {
    name: 'noor.qadrPlan.v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ nights }) => ({ nights }),
  }),
);

const PLAN: { id: string; icon: IconName; title: string; detail: string }[] = [
  { id: 'maghrib', icon: 'weather-sunset-down', title: 'Iftar and Maghrib', detail: 'Break the fast, make dua, pray Maghrib in congregation.' },
  { id: 'isha', icon: 'mosque', title: 'Isha and Taraweeh', detail: 'Pray Isha in jama‘ah. Whoever prays Isha and Fajr in congregation is like one who prayed the whole night (Muslim 656).' },
  { id: 'quran', icon: 'book-open-page-variant', title: 'Quran', detail: 'Read Surah Al-Qadr (97) and your khatam portion.' },
  { id: 'sadaqah', icon: 'hand-heart-outline', title: 'Sadaqah', detail: 'Give something every night, so you are sure to give on Laylat al-Qadr.' },
  { id: 'qiyam', icon: 'star-crescent', title: 'Qiyam in the last third', detail: 'Allah descends each night in the last third and asks who is calling Him (Bukhari 1145).' },
  { id: 'dua', icon: 'hands-pray', title: 'Dua', detail: 'Repeat the Qadr dua. Ask for your family, the ummah and those who passed away.' },
  { id: 'suhoor', icon: 'weather-sunset-up', title: 'Suhoor and Fajr', detail: 'End with suhoor and Fajr in congregation.' },
];

const SIGNS = [
  { text: 'The morning after, the sun rises without strong rays.', source: 'Muslim 762' },
  { text: 'A calm, gentle night, neither hot nor cold.', source: 'Ibn Khuzaymah 2192' },
  { text: 'It is in the last ten, in the odd nights.', source: 'Bukhari 2017' },
];

export default function Qadr() {
  const t = useToday();
  const r = t.ramadan;
  const night = r.inRamadan ? Math.max(21, Math.min(30, r.tonight)) : 21;
  const isTonight = r.inRamadan && r.tonight >= 21 && r.tonight <= 30;
  const key = ramadanKey(r);
  const plan = useQadrPlan();
  const done = plan.nights[`${key}-${night}`] ?? {};
  const toggleDeed = useTracker((s) => s.toggleDeed);
  const qiyamDone = useTracker((s) => s.days[trackKey(key, night)]?.deeds.qiyam);
  const { tap, byDay } = useDhikr();
  const { markTasbih } = useDevotion();
  const afw = byDay[dateKey()]?.afw ?? 0;

  return (
    <Screen>
      <AppHeader back subtitle="The last ten nights" />
      <View style={styles.hero}>
        <LinearGradient colors={['#5E3A10', '#2E1A44', '#1A0F2E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        <Stars count={30} />
        <T v="arabic" color={colors.goldBright} style={{ textAlign: 'center', fontSize: 30, lineHeight: 56 }}>لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ</T>
        <T v="quote" color={colors.text} style={{ textAlign: 'center' }}>“The Night of Decree is better than a thousand months.” Al-Qadr 97:3</T>
        <Row gap={6} style={{ justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
          {Array.from({ length: 10 }, (_, i) => 21 + i).map((n) => {
            const odd = isOddNight(n);
            const cur = isTonight && n === r.tonight;
            return (
              <View key={n} style={[styles.night, odd && { borderColor: colors.goldStroke, backgroundColor: colors.goldSoft }, cur && { backgroundColor: colors.gold, borderColor: colors.gold }]}>
                <T v="monoSm" color={cur ? colors.onGold : odd ? colors.goldBright : colors.textMuted}>{n}</T>
                {odd ? <Icon name="star-four-points" size={9} color={cur ? colors.onGold : colors.gold} /> : null}
              </View>
            );
          })}
        </Row>
        <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>
          {isTonight ? `Tonight is night ${r.tonight}${isOddNight(r.tonight) ? ', an odd night' : ''}. It begins at Maghrib (${fmtTime(t.times.maghrib)}).` : 'Night 21 begins at Maghrib on the 20th day. Plan ahead.'}
        </T>
      </View>

      <Card variant="gold" style={{ gap: 10 }}>
        <T v="labelXs" color={colors.gold}>The dua the Prophet ﷺ taught Aisha (ra)</T>
        <T v="arabic" color={colors.goldBright} style={{ textAlign: 'center', fontSize: 24, lineHeight: 46 }}>{QADR_DUA.ar}</T>
        <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>{QADR_DUA.latin}</T>
        <T v="bodyMd" style={{ textAlign: 'center' }}>{QADR_DUA.en}</T>
        <T v="labelMd" color={colors.gold} style={{ textAlign: 'center' }}>{QADR_DUA.source}</T>
        <GoldButton label={`Say it · ${afw} today`} icon="fingerprint" onPress={() => { tap('afw'); markTasbih(); }} />
      </Card>

      <SectionHeader title="Tonight’s plan" subtitle="Tick as you go" />
      {PLAN.map((p) => {
        const on = p.id === 'qiyam' ? !!qiyamDone : !!done[p.id];
        return (
          <Pressable
            key={p.id}
            onPress={() => {
              if (p.id !== 'qiyam') plan.toggle(`${key}-${night}`, p.id);
              else if (r.inRamadan) toggleDeed(key, night, 'qiyam');
            }}
            style={[styles.step, on && { borderColor: colors.emeraldStroke, backgroundColor: colors.emeraldSoft }]}
          >
            <Icon name={on ? 'check-circle' : p.icon} size={22} color={on ? colors.emeraldBright : colors.gold} />
            <View style={{ flex: 1 }}>
              <T v="headlineSm">{p.title}</T>
              <T v="bodySm" color={colors.textMuted}>{p.detail}</T>
            </View>
          </Pressable>
        );
      })}
      <T v="bodySm" color={colors.textMuted}>Last third of tonight starts around {fmtTime(t.times.lastThird)}.</T>

      <GhostButton label="Set an alarm for the last third" icon="alarm" tone="gold" onPress={() => router.push('/tahajjud?tab=alarms' as never)} />

      <SectionHeader title="Signs of the night" />
      <Card>
        {SIGNS.map((s) => (
          <Row key={s.text} gap={8} style={{ alignItems: 'flex-start' }}>
            <Icon name="weather-sunny" size={16} color={colors.gold} />
            <T v="bodySm" style={{ flex: 1 }}>{s.text} <T v="bodySm" color={colors.textFaint}>({s.source})</T></T>
          </Row>
        ))}
      </Card>

      <Card variant="emerald" onPress={() => router.push('/family')} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Icon name="account-group" size={24} color={colors.emeraldBright} />
        <View style={{ flex: 1 }}>
          <T v="headlineSm">Seek it together</T>
          <T v="bodySm" color={colors.textMuted}>Split the Quran with your family and finish it by the 27th night.</T>
        </View>
      </Card>
      <Pill label="Seek every odd night. No one knows for certain which it is." tone="neutral" icon="information-outline" />
      <View style={{ height: space.sm }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.goldStroke, padding: space.md, gap: 6 },
  night: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.glassStrokeStrong },
  step: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStroke, backgroundColor: colors.glass1 },
});
