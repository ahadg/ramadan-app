// Taraweeh: log each night's prayer (how many rak'ahs, masjid or home) and see
// the nights you stood. Night n is the evening before day n's fast.
import { useState } from 'react';
import { View } from 'react-native';
import { NightGrid, Stepper } from '@/components/NightGrid';
import { AppHeader, Card, Chip, Enter, GhostButton, GoldButton, Pill, Row, Screen, Stat, T } from '@/components/ui';
import { isOddNight } from '@/data/ramadan';
import { useRamadanDays } from '@/data/ramadanLog';
import { fmtTime } from '@/lib/prayerTimes';
import { ramadanKey, useToday } from '@/lib/today';
import { useTracker, type Taraweeh } from '@/store/tracker';
import { colors } from '@/theme/tokens';

export default function TaraweehScreen() {
  const t = useToday(30000);
  const r = t.ramadan;
  // The first Taraweeh is on the evening before the first fast.
  const eve = !r.inRamadan && r.daysUntil === 1;
  const tonight = eve ? 1 : Math.min(30, r.tonight);
  const days = useRamadanDays(r);
  const patch = useTracker((s) => s.patch);
  const key = ramadanKey(r);
  const [picked, setPicked] = useState<number | null>(null);
  const n = picked ?? tonight;
  const open = r.inRamadan || eve;
  const log = open ? days[n - 1]?.log?.taraweeh : undefined;
  const last = days.findLast((d) => d.log?.taraweeh)?.log?.taraweeh;
  const [draft, setDraft] = useState<Taraweeh | null>(null);
  const value = log ?? draft ?? last ?? { rakahs: 8, place: 'masjid' as const };
  const change = (p: Partial<Taraweeh>) => (log ? patch(key, n, { taraweeh: { ...log, ...p } }) : setDraft({ ...value, ...p }));
  const nights = days.filter((d) => d.log?.taraweeh);
  const rakahs = nights.reduce((a, d) => a + (d.log?.taraweeh?.rakahs ?? 0), 0);

  return (
    <Screen>
      <AppHeader back subtitle="Taraweeh" />
      {open ? (
        <>
          <Enter>
            <Card variant={log ? 'emerald' : 'gold'} style={{ gap: 14 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View>
                  <T v="labelXs" color={colors.gold}>{n === tonight ? 'Tonight' : 'Earlier night'}</T>
                  <T v="headlineLg">Night {n}</T>
                </View>
                {log ? <Pill label="Prayed" tone="emerald" icon="check" /> : isOddNight(n) ? <Pill label="Odd night" tone="gold" icon="star-four-points" /> : null}
              </Row>
              {n === tonight ? <T v="bodySm" color={colors.textMuted}>Isha is at {fmtTime(t.times.isha)}. Taraweeh follows it.</T> : null}
              <Row style={{ justifyContent: 'space-between' }}>
                <T v="bodyMd">Rak‘ahs</T>
                <Stepper label="rak‘ahs" value={value.rakahs} min={2} max={36} step={2} onChange={(rakahs) => change({ rakahs })} />
              </Row>
              <Row gap={8}>
                <Chip label="At the masjid" active={value.place === 'masjid'} onPress={() => change({ place: 'masjid' })} />
                <Chip label="At home" active={value.place === 'home'} onPress={() => change({ place: 'home' })} />
              </Row>
              {log ? (
                <GhostButton label="Remove this night" onPress={() => patch(key, n, { taraweeh: undefined })} />
              ) : (
                <GoldButton label={n === tonight ? 'I prayed Taraweeh' : `I prayed on night ${n}`} icon="check" onPress={() => patch(key, n, { taraweeh: value })} />
              )}
            </Card>
          </Enter>
          <Row gap={8}>
            <Stat label="Nights" value={`${nights.length}`} caption="prayed" icon="weather-night" />
            <Stat label="Rak‘ahs" value={`${rakahs}`} caption="in all" icon="hands-pray" tone="emerald" />
            <Stat label="Masjid" value={`${nights.filter((d) => d.log?.taraweeh?.place === 'masjid').length}`} caption="nights" icon="mosque" />
          </Row>
          <NightGrid
            today={tonight}
            last={tonight}
            picked={picked}
            onPick={(i) => {
              setPicked(i);
              setDraft(null);
            }}
            cell={(i) => {
              const x = days[i - 1].log?.taraweeh;
              return { tone: x ? 'emerald' : isOddNight(i) ? 'gold' : undefined, note: x ? String(x.rakahs) : undefined, label: `Night ${i}${x ? `, ${x.rakahs} rak‘ahs` : ''}` };
            }}
          />
        </>
      ) : (
        <Card variant="gold">
          <T v="headlineSm">Taraweeh starts the night before the first fast</T>
          <T v="bodySm" color={colors.textMuted}>{r.daysUntil - 1} nights from now, after Isha.</T>
        </Card>
      )}
      <Card variant="moon">
        <T v="bodyMd">Whoever stands in prayer in Ramadan with faith, hoping for reward from Allah, their past sins are forgiven.</T>
        <T v="labelMd" color={colors.moon}>Bukhari 37, meaning</T>
        <T v="bodyMd">Whoever prays with the imam until he finishes, a whole night’s prayer is written for them.</T>
        <T v="labelMd" color={colors.moon}>Tirmidhi 806, meaning</T>
      </Card>
      <T v="bodySm" color={colors.textFaint}>Masjids differ in how many rak‘ahs they pray. Follow your imam.</T>
    </Screen>
  );
}
