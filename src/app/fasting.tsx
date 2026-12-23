// Fasting: mark each day kept or missed, see the month, and keep track of the
// fasts still to make up (from this Ramadan and from earlier ones).
import { router } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';
import { NightGrid, Stepper } from '@/components/NightGrid';
import { AppHeader, Card, Chip, Enter, GhostButton, GoldButton, Icon, Pill, ProgressBar, Row, Screen, SectionHeader, Stat, T } from '@/components/ui';
import { fastStreak, useRamadanDays } from '@/data/ramadanLog';
import { dateKey, dateOfDay, ramadanKey, useToday } from '@/lib/today';
import { fmtTime } from '@/lib/prayerTimes';
import { useFastQada, useFastsOwed } from '@/store/fastQada';
import { useTracker, type MissReason } from '@/store/tracker';
import { colors } from '@/theme/tokens';

const REASONS: { id: MissReason; label: string }[] = [
  { id: 'travel', label: 'Travelling' },
  { id: 'illness', label: 'Illness' },
  { id: 'period', label: 'Period or postnatal' },
  { id: 'pregnancy', label: 'Pregnant or nursing' },
  { id: 'other', label: 'Other' },
];

export default function FastingScreen() {
  const t = useToday(30000);
  const r = t.ramadan;
  const days = useRamadanDays(r);
  const patch = useTracker((s) => s.patch);
  const [picked, setPicked] = useState<number | null>(null);
  const key = ramadanKey(r);
  const n = picked ?? r.day;
  const day = r.inRamadan ? days[n - 1] : undefined;
  const fast = day?.log?.fast;
  const kept = days.filter((d) => d.log?.fast?.kept).length;
  const missed = days.filter((d) => d.log?.fast && !d.log.fast.kept).length;

  return (
    <Screen>
      <AppHeader back subtitle="Fasting" />
      <Card onPress={() => router.push('/fasting-faq')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name="help-circle-outline" size={24} color={colors.rose} />
        <View style={{ flex: 1 }}>
          <T v="headlineSm">Does this break my fast?</T>
          <T v="bodySm" color={colors.textMuted}>Miswak, ghusl, travel, inhalers and more, with sources</T>
        </View>
        <Icon name="chevron-right" size={18} color={colors.textMuted} />
      </Card>

      {r.inRamadan && day ? (
        <>
          <Enter>
            <Card variant={fast ? (fast.kept ? 'emerald' : 'raised') : 'gold'} style={{ gap: 12 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View>
                  <T v="labelXs" color={colors.gold}>{n === r.day ? 'Today' : new Date(`${dateOfDay(r, n)}T12:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</T>
                  <T v="headlineLg">Day {n} of Ramadan</T>
                </View>
                {fast ? <Pill label={fast.kept ? 'Kept' : 'To make up'} tone={fast.kept ? 'emerald' : 'ember'} icon={fast.kept ? 'check' : 'history'} /> : null}
              </Row>
              {n === r.day ? <T v="bodySm" color={colors.textMuted}>Fajr {fmtTime(t.times.fajr)} · Iftar {fmtTime(t.times.maghrib)}</T> : null}
              <Row gap={8}>
                <GoldButton label={fast?.kept ? 'Fast kept' : 'I fasted'} icon="check" onPress={() => patch(key, n, { fast: fast?.kept ? undefined : { kept: true } })} style={{ flex: 1 }} />
                <GhostButton label="I did not fast" onPress={() => patch(key, n, { fast: fast && !fast.kept ? undefined : { kept: false, reason: 'other' } })} style={{ flex: 1 }} />
              </Row>
              {fast && !fast.kept ? (
                <View style={{ gap: 8 }}>
                  <T v="labelXs" color={colors.textMuted}>Reason (only on your phone and your backup)</T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {REASONS.map((x) => (
                      <Chip key={x.id} label={x.label} active={fast.reason === x.id} onPress={() => patch(key, n, { fast: { kept: false, reason: x.id } })} />
                    ))}
                  </View>
                  <T v="bodySm" color={colors.textMuted}>It is added to your fasts to make up below.</T>
                </View>
              ) : null}
            </Card>
          </Enter>
          <Row gap={8}>
            <Stat label="Kept" value={`${kept}`} caption={`of ${r.day} so far`} icon="check-circle-outline" tone="emerald" />
            <Stat label="In a row" value={`${fastStreak(days, r.day)}`} caption="excused days pause it" icon="fire" />
            <Stat label="Missed" value={`${missed}`} caption="to make up" icon="history" />
          </Row>
          <NightGrid
            today={r.day}
            last={r.day}
            picked={picked}
            onPick={setPicked}
            cell={(i) => {
              const f = days[i - 1].log?.fast;
              return { tone: f ? (f.kept ? 'emerald' : 'ember') : undefined, icon: f ? (f.kept ? 'check' : 'history') : undefined, label: `Day ${i}, ${f ? (f.kept ? 'fasted' : 'missed') : 'not marked'}` };
            }}
          />
        </>
      ) : (
        <Card variant="gold">
          <T v="headlineSm">Ramadan begins in {r.daysUntil} days</T>
          <T v="bodySm" color={colors.textMuted}>A good time to make up any fasts you still owe, before it arrives.</T>
        </Card>
      )}

      <MakeUp />
    </Screen>
  );
}

function MakeUp() {
  const owed = useFastsOwed();
  const { earlier, setEarlier, madeUp, toggleMadeUp, remind, setRemind } = useFastQada();
  const today = dateKey();
  const doneToday = madeUp.includes(today);
  return (
    <>
      <SectionHeader title="Fasts to make up" subtitle={owed.total ? `${owed.left} left of ${owed.total}` : 'Nothing owed'} />
      <Card style={{ gap: 14 }}>
        {owed.total ? <ProgressBar value={owed.madeUp / owed.total} tone="emerald" height={8} /> : null}
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <T v="headlineSm">From earlier years</T>
            <T v="bodySm" color={colors.textMuted}>Your best estimate is fine</T>
          </View>
          <Stepper label="fasts from earlier years" value={earlier} max={3650} onChange={setEarlier} />
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="bodyMd">Missed in Ramadan (marked above)</T>
          <T v="monoSm" style={{ fontSize: 16 }}>{owed.missed}</T>
        </Row>
        {owed.left || doneToday ? (
          <GhostButton label={doneToday ? 'Made one up today. Tap to undo' : 'I made one up today'} icon={doneToday ? 'check-circle' : 'plus-circle-outline'} tone="emerald" onPress={() => toggleMadeUp(today)} />
        ) : null}
        {owed.left ? (
          <Row gap={10}>
            <Icon name="bell-outline" size={20} color={remind ? colors.gold : colors.textMuted} />
            <View style={{ flex: 1 }}>
              <T v="bodyMd">Remind me on Sunday and Wednesday evenings</T>
              <T v="bodySm" color={colors.textMuted}>Before a Monday or Thursday fast, outside Ramadan</T>
            </View>
            <Switch accessibilityLabel="Make-up fast reminders" value={remind} onValueChange={setRemind} trackColor={{ true: colors.goldDim, false: colors.surfaceHigh }} thumbColor={remind ? colors.goldBright : '#888'} />
          </Row>
        ) : null}
      </Card>
      <Card variant="moon">
        <T v="quote">“…and whoever is ill or on a journey, then an equal number of other days.”</T>
        <T v="labelMd" color={colors.moon}>Al-Baqarah 2:185</T>
        <T v="bodySm" color={colors.textMuted}>If you cannot fast at all because of age or lasting illness, 2:184 speaks of feeding a poor person for each day. Ask a scholar you trust about your own case.</T>
      </Card>
    </>
  );
}
