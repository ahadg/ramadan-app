// Prayer times for today and the week, calculated on the device for your
// place, plus suhoor/iftar, the last third of the night and the qibla.
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppHeader, Card, Icon, IconButton, Pill, Row, Screen, SectionHeader, T } from '@/components/ui';
import { METHOD_LABELS } from '@/lib/cities';
import { PRAYER_META, fmtCountdown, fmtTime, qiblaBearing, timesFor } from '@/lib/prayerTimes';
import { useToday } from '@/lib/today';
import { usePlace, useSettings } from '@/store/settings';
import { colors, radius } from '@/theme/tokens';

export default function PrayerTimesScreen() {
  const t = useToday();
  const place = usePlace();
  const { method, madhab } = useSettings();
  const qibla = Math.round(qiblaBearing(place.lat, place.lng));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(t.now.getFullYear(), t.now.getMonth(), t.now.getDate() + i);
    return { d, times: timesFor(d, { lat: place.lat, lng: place.lng, method, madhab }) };
  });

  return (
    <Screen>
      <AppHeader back subtitle="Prayer times" right={<IconButton icon="map-marker-outline" label="Change place" onPress={() => router.push('/settings')} />} />
      <Card variant="gold" style={{ alignItems: 'center', gap: 4 }}>
        <T v="labelXs" color={colors.gold}>{t.next.name} in</T>
        <T v="monoLg" color={colors.goldBright} style={{ fontSize: 40, lineHeight: 46 }}>{fmtCountdown(t.next.at.getTime() - t.now.getTime())}</T>
        <T v="bodySm" color={colors.textMuted}>{place.name} · {METHOD_LABELS[method]} · Asr {madhab === 'hanafi' ? 'Hanafi' : 'Shafi‘i/standard'}</T>
      </Card>

      <Card>
        {PRAYER_META.map((p) => {
          const now = t.current === p.id;
          return (
            <Row key={p.id} style={[styles.row, now && { backgroundColor: colors.goldSoft }]}>
              <Icon name={p.icon} size={20} color={now ? colors.goldBright : colors.textMuted} />
              <T v="headlineSm" style={{ flex: 1 }} color={now ? colors.goldBright : colors.text}>{p.name}</T>
              <T v="arabic" color={colors.textMuted} style={{ fontSize: 16, lineHeight: 28, marginRight: 10 }}>{p.arabic}</T>
              <T v="monoSm" style={{ fontSize: 16 }}>{fmtTime(t.times[p.id])}</T>
            </Row>
          );
        })}
        <Row style={styles.row}>
          <Icon name="white-balance-sunny" size={20} color={colors.textFaint} />
          <T v="bodyMd" color={colors.textMuted} style={{ flex: 1 }}>Sunrise</T>
          <T v="monoSm" color={colors.textMuted} style={{ fontSize: 16 }}>{fmtTime(t.times.sunrise)}</T>
        </Row>
      </Card>

      <Row gap={8}>
        <Card style={{ flex: 1 }}>
          <T v="labelXs" color={colors.moon}>Suhoor ends</T>
          <T v="monoLg" style={{ fontSize: 22 }}>{fmtTime(t.times.fajr)}</T>
        </Card>
        <Card style={{ flex: 1 }}>
          <T v="labelXs" color={colors.gold}>Iftar</T>
          <T v="monoLg" style={{ fontSize: 22 }}>{fmtTime(t.times.maghrib)}</T>
        </Card>
      </Row>
      <Row gap={8}>
        <Card style={{ flex: 1 }}>
          <T v="labelXs" color={colors.emeraldBright}>Last third</T>
          <T v="monoLg" style={{ fontSize: 22 }}>{fmtTime(t.times.lastThird)}</T>
        </Card>
        <Card style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ transform: [{ rotate: `${qibla}deg` }] }}>
            <Icon name="navigation" size={28} color={colors.gold} />
          </View>
          <View>
            <T v="labelXs" color={colors.gold}>Qibla</T>
            <T v="monoLg" style={{ fontSize: 22 }}>{qibla}°</T>
          </View>
        </Card>
      </Row>
      <T v="bodySm" color={colors.textFaint}>Qibla is degrees clockwise from true north.</T>

      <SectionHeader title="This week" subtitle="Suhoor and iftar" />
      <Card>
        {week.map(({ d, times }, i) => (
          <Row key={i} style={styles.row}>
            <T v="labelMd" style={{ width: 92 }} color={i === 0 ? colors.gold : colors.text}>{i === 0 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</T>
            <Row gap={4} style={{ flex: 1 }}>
              <Icon name="weather-sunset-up" size={14} color={colors.moon} />
              <T v="monoSm">{fmtTime(times.fajr)}</T>
            </Row>
            <Row gap={4}>
              <Icon name="weather-sunset-down" size={14} color={colors.gold} />
              <T v="monoSm">{fmtTime(times.maghrib)}</T>
            </Row>
          </Row>
        ))}
      </Card>
      <Pill label="Follow your local masjid if its timetable differs" tone="neutral" icon="information-outline" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10, paddingVertical: 10, paddingHorizontal: 6, borderRadius: radius.md },
});
