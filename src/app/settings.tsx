// Settings: place and Adhan, moon sighting, reminders, backup and the Ramadan preview.
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Switch, View } from 'react-native';
import { AppHeader, Card, Chip, GhostButton, Icon, type IconName, Row, Screen, SectionHeader, T } from '@/components/ui';
import { currentPlace, usePrayerSettings } from '@/data/prayerSettings';
import { useReminderPlan } from '@/data/reminderPlan';
import { methodById } from '@/lib/prayerCalc';
import { useClockFormat } from '@/lib/timeFormat';
import { useAccount } from '@/server/account';
import { useSync } from '@/server/sync';
import { canNotify, planReminders, REMINDERS, useReminders } from '@/store/reminders';
import { useSettings } from '@/store/settings';
import { colors, radius } from '@/theme/tokens';
import type { WIDGET_NAMES } from '@/widgets/names';
import { pinWidget } from '@/widgets/native';

const WIDGETS: [(typeof WIDGET_NAMES)[number], string][] = [['FastWidget', 'Iftar and suhoor'], ['PrayerWidget', 'Next prayer'], ['MonthWidget', 'My Ramadan'], ['KhatamWidget', 'My khatam']];

function Link({ icon, title, detail, href }: { icon: IconName; title: string; detail: string; href: Href }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(href)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, opacity: pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={22} color={colors.gold} />
      <View style={{ flex: 1 }}>
        <T v="headlineSm">{title}</T>
        <T v="bodySm" color={colors.textMuted}>{detail}</T>
      </View>
      <Icon name="chevron-right" size={20} color={colors.textFaint} />
    </Pressable>
  );
}

/** Whether your record is safe on your account. */
function Backup() {
  const { userId, plus } = useAccount();
  const { savedAt, busy, error, run } = useSync();
  const line = !userId
    ? 'Sign in to keep your record if you change phones.'
    : busy
      ? 'Saving…'
      : (error ?? (plus ? (savedAt ? `Saved ${new Date(savedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : 'Not saved yet') : 'Your record is on this phone. Backup is part of Tariq+.'));
  return (
    <Card style={{ gap: 10 }}>
      <Row gap={12}>
        <Icon name={error ? 'cloud-alert-outline' : 'cloud-check-outline'} size={22} color={savedAt && !error ? colors.emeraldBright : colors.textMuted} />
        <T v="bodyMd" style={{ flex: 1 }}>{line}</T>
      </Row>
      {userId && plus ? <GhostButton label="Back up now" icon="cloud-upload-outline" tone="emerald" onPress={() => void run()} /> : null}
    </Card>
  );
}

export default function Settings() {
  const s = useSettings();
  const ps = usePrayerSettings();
  const rem = useReminders();
  const { options } = useReminderPlan();
  const { h12, setH12 } = useClockFormat();
  const [remMsg, setRemMsg] = useState('');

  const enableReminders = async () => {
    const n = await planReminders(rem.items, options, true);
    setRemMsg(n ? `${n} reminders set for the next 4 days.` : 'Nothing to schedule yet. Ramadan reminders start the evening before the first fast. If notifications are off, turn them on in your phone’s settings.');
  };

  return (
    <Screen>
      <AppHeader back subtitle="Settings" />

      <SectionHeader title="Prayer times and Adhan" />
      <Card style={{ gap: 4 }}>
        <Link icon="map-marker-outline" title={currentPlace(ps).name} detail={`${methodById(ps.method).name} · Asr ${ps.asr === 'hanafi' ? 'Hanafi' : 'standard'} · Adhan sounds`} href="/prayer-settings" />
        <Link icon="alarm" title="Suhoor and night alarms" detail="A real alarm, with a task to wake you" href={'/tahajjud?tab=alarms' as Href} />
      </Card>
      <Row gap={8}>
        <Chip label="24-hour" active={!h12} onPress={() => setH12(false)} />
        <Chip label="12-hour" active={h12} onPress={() => setH12(true)} />
      </Row>

      {Platform.OS === 'web' ? null : (
        <>
          <SectionHeader title="Home screen widgets" />
          <Card style={{ gap: 10 }}>
            {pinWidget ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {WIDGETS.map(([id, label]) => <Chip key={id} label={`+ ${label}`} onPress={() => pinWidget?.(id)} />)}
              </View>
            ) : (
              <T v="bodyMd">{WIDGETS.map(([, label]) => label).join(', ')}</T>
            )}
            <T v="bodySm" color={colors.textMuted}>{pinWidget ? 'Tap one to add it, or hold an empty place on your home screen and choose Widgets.' : 'Hold an empty place on your home screen, tap Edit, then Add Widget, and search for Noor. They also fit on the Lock Screen.'}</T>
          </Card>
        </>
      )}

      <SectionHeader title="Backup" />
      <Backup />

      <SectionHeader title="Moon sighting" subtitle="If your masjid started Ramadan a day earlier or later, adjust here." />
      <Row gap={8}>
        {[-2, -1, 0, 1, 2].map((n) => (
          <Chip key={n} label={n === 0 ? 'Calculated' : `${n > 0 ? '+' : ''}${n}`} active={s.hijriOffset === n} onPress={() => s.set({ hijriOffset: n })} />
        ))}
      </Row>

      <SectionHeader title="Reminders" subtitle={canNotify ? 'Planned from your prayer times. Open Noor every few days to keep them going' : 'Notifications work on a phone, not on the web preview'} />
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
                    {(r.offsets ?? []).map((m) => (
                      <Pressable key={m} onPress={() => rem.set(r.id, { offset: m })} style={[styles.mini, it.offset === m && styles.miniOn]}>
                        <T v="labelMd" color={it.offset === m ? colors.onGold : colors.textMuted} style={{ fontSize: 11 }}>{m}</T>
                      </Pressable>
                    ))}
                    <T v="bodySm" color={colors.textFaint}>{r.offsetLabel}</T>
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

      <SectionHeader title="Quran and azkar" />
      <Card style={{ gap: 4 }}>
        <Link icon="book-clock-outline" title="Khatam reminders" detail="Daily portion and evening catch-up" href="/quran/khatam" />
        <Link icon="account-voice" title="Reciter" detail="The voice used everywhere" href="/reciters" />
        <Link icon="white-balance-sunny" title="Azkar" detail="Morning, evening and after prayer" href="/azkar" />
      </Card>

      <SectionHeader title="Preview Ramadan" subtitle="See the app as it looks on a given Ramadan day" />
      <View style={styles.wrap}>
        <Chip label="Off" active={s.previewDay === null} onPress={() => s.set({ previewDay: null })} />
        {[1, 10, 17, 20, 21, 27, 29].map((d) => (
          <Chip key={d} label={`Day ${d}`} active={s.previewDay === d} onPress={() => s.set({ previewDay: d })} />
        ))}
      </View>
      <T v="bodySm" color={colors.textFaint}>Hijri dates are calculated and can be a day off the local moon sighting.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mini: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1, borderColor: colors.glassStrokeStrong },
  miniOn: { backgroundColor: colors.gold, borderColor: colors.gold },
});
