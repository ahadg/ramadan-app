// Settings: your name, place (preset city or GPS), calculation method, Asr
// madhab, the moon-sighting adjustment, reminders and the Ramadan preview.
import * as Location from 'expo-location';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';
import { AppHeader, Card, Chip, GhostButton, Icon, Row, Screen, SectionHeader, T } from '@/components/ui';
import { CITIES, METHOD_LABELS, type MethodId } from '@/lib/cities';
import { canNotify, planReminders, REMINDERS, useReminders } from '@/store/reminders';
import { usePlace, useSettings } from '@/store/settings';
import { colors, fonts, radius } from '@/theme/tokens';

export default function Settings() {
  const s = useSettings();
  const place = usePlace();
  const rem = useReminders();
  const [locMsg, setLocMsg] = useState('');
  const [remMsg, setRemMsg] = useState('');

  const useLocation = async () => {
    setLocMsg('Finding you…');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return setLocMsg('Location permission was not given.');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      let name = 'My location';
      try {
        const [g] = await Location.reverseGeocodeAsync(pos.coords);
        name = g?.city ?? g?.region ?? name;
      } catch {}
      s.set({ custom: { name, lat: pos.coords.latitude, lng: pos.coords.longitude } });
      setLocMsg(`Using ${name}. Pick a calculation method below.`);
    } catch {
      setLocMsg('Could not get your location.');
    }
  };

  const enableReminders = async () => {
    const n = await planReminders(rem.items, { lat: place.lat, lng: place.lng, method: s.method, madhab: s.madhab }, s.hijriOffset, true);
    setRemMsg(n ? `${n} reminders set for the next 7 days.` : 'Notifications are off for this app. Turn them on in system settings.');
  };

  return (
    <Screen>
      <AppHeader back subtitle="Settings" />

      <SectionHeader title="Your name" />
      <TextInput value={s.name} onChangeText={(name) => s.set({ name })} style={styles.input} placeholderTextColor={colors.textFaint} placeholder="Name" />

      <SectionHeader title="Place" subtitle={`Now: ${place.name}`} />
      <GhostButton label="Use my location" icon="crosshairs-gps" tone="gold" onPress={useLocation} />
      {locMsg ? <T v="bodySm" color={colors.textMuted}>{locMsg}</T> : null}
      <View style={styles.wrap}>
        {CITIES.map((c) => (
          <Chip key={c.id} label={c.name} active={!s.custom && s.cityId === c.id} onPress={() => s.set({ cityId: c.id, custom: undefined, method: c.method })} />
        ))}
      </View>

      <SectionHeader title="Calculation method" />
      <View style={styles.wrap}>
        {(Object.keys(METHOD_LABELS) as MethodId[]).map((m) => (
          <Chip key={m} label={METHOD_LABELS[m]} active={s.method === m} onPress={() => s.set({ method: m })} />
        ))}
      </View>
      <SectionHeader title="Asr time" />
      <Row gap={8}>
        <Chip label="Standard (Shafi‘i, Maliki, Hanbali)" active={s.madhab === 'shafi'} onPress={() => s.set({ madhab: 'shafi' })} />
        <Chip label="Hanafi" active={s.madhab === 'hanafi'} onPress={() => s.set({ madhab: 'hanafi' })} />
      </Row>

      <SectionHeader title="Moon sighting" subtitle="If your masjid started Ramadan a day earlier or later, adjust here." />
      <Row gap={8}>
        {[-2, -1, 0, 1, 2].map((n) => (
          <Chip key={n} label={n === 0 ? 'Calculated' : `${n > 0 ? '+' : ''}${n} day`} active={s.hijriOffset === n} onPress={() => s.set({ hijriOffset: n })} />
        ))}
      </Row>

      <SectionHeader title="Reminders" subtitle={canNotify ? 'Planned 7 days ahead from your prayer times' : 'Notifications work on a phone, not on the web preview'} />
      <Card style={{ gap: 4 }}>
        {REMINDERS.map((r) => {
          const it = rem.items[r.id];
          return (
            <Row key={r.id} gap={10} style={{ paddingVertical: 8 }}>
              <Icon name={r.icon} size={20} color={it.on ? colors.gold : colors.textMuted} />
              <View style={{ flex: 1 }}>
                <T v="headlineSm">{r.title}</T>
                <T v="bodySm" color={colors.textMuted}>{r.detail}</T>
                {r.offsetLabel && it.on ? (
                  <Row gap={6} style={{ marginTop: 6 }}>
                    {(r.id === 'suhoor' ? [15, 30, 45, 60] : r.id === 'iftar' ? [0, 5, 10, 15] : [0, 15, 30]).map((m) => (
                      <Pressable key={m} onPress={() => rem.set(r.id, { offset: m })} style={[styles.mini, it.offset === m && styles.miniOn]}>
                        <T v="labelMd" color={it.offset === m ? colors.onGold : colors.textMuted} style={{ fontSize: 11 }}>{m}</T>
                      </Pressable>
                    ))}
                    <T v="bodySm" color={colors.textFaint}>{r.offsetLabel}</T>
                  </Row>
                ) : null}
                {r.id === 'quran' && it.on ? (
                  <Row gap={6} style={{ marginTop: 6 }}>
                    {['06:00', '14:00', '17:00', '22:00'].map((tm) => (
                      <Pressable key={tm} onPress={() => rem.set('quran', { time: tm })} style={[styles.mini, it.time === tm && styles.miniOn]}>
                        <T v="labelMd" color={it.time === tm ? colors.onGold : colors.textMuted} style={{ fontSize: 11 }}>{tm}</T>
                      </Pressable>
                    ))}
                  </Row>
                ) : null}
              </View>
              <Switch value={it.on} onValueChange={(on) => rem.set(r.id, { on })} trackColor={{ true: colors.goldDim, false: colors.surfaceHigh }} thumbColor={it.on ? colors.goldBright : '#888'} />
            </Row>
          );
        })}
      </Card>
      {canNotify ? <GhostButton label="Allow notifications and schedule" icon="bell-ring-outline" tone="gold" onPress={enableReminders} /> : null}
      {remMsg ? <T v="bodySm" color={colors.textMuted}>{remMsg}</T> : null}

      <SectionHeader title="Preview Ramadan" subtitle="See the app as it looks on a given Ramadan day" />
      <View style={styles.wrap}>
        <Chip label="Off" active={s.previewDay === null} onPress={() => s.set({ previewDay: null })} />
        {[1, 10, 17, 20, 21, 27, 29].map((d) => (
          <Chip key={d} label={`Day ${d}`} active={s.previewDay === d} onPress={() => s.set({ previewDay: d })} />
        ))}
      </View>
      <T v="bodySm" color={colors.textFaint}>Prayer times use the adhan library. Hijri dates are calculated and can be a day off the local moon sighting.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { height: 46, paddingHorizontal: 14, borderRadius: radius.md, color: colors.text, fontFamily: fonts.regular, fontSize: 15, backgroundColor: colors.recessed, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mini: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  miniOn: { backgroundColor: colors.gold, borderColor: colors.gold },
});
