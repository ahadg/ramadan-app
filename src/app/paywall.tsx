import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Card, GhostButton, GoldButton, Icon, IconButton, Pill, Row, Screen, T } from '@/components/ui';
import { LogoMark } from '@/components/Logo';
import { useEntitlement } from '@/premium/entitlement';
import { FEATURES, TRIAL_DAYS, type FeatureId } from '@/premium/features';
import { colors, fonts, space } from '@/theme/tokens';

const PERKS: { icon: Parameters<typeof Icon>[0]['name']; title: string; body: string }[] = [
  { icon: 'alarm', title: 'Suhoor and night-prayer alarms', body: 'A real alarm over the lock screen with Quran wake-up ayat, and a small task so you truly wake.' },
  { icon: 'account-heart', title: 'Unlimited buddy streaks', body: 'Keep daily streaks with as many friends as you like (3 free).' },
  { icon: 'account-group-outline', title: 'The Ummah, live', body: 'Daily posts, finding members near you and messages with friends.' },
  { icon: 'cloud-check-outline', title: 'Backup', body: 'Your fasts, prayers, khatam and Taraweeh are kept on your account.' },
  { icon: 'weather-night', title: 'All Sakinah tracks', body: 'Every sleep, calm and motivation recitation, with sleep timer.' },
  { icon: 'dots-circle', title: 'Every tasbih bead', body: 'Tiger’s eye, lapis, turquoise, amber, crystal and onyx (olive wood and red aqeeq free).' },
  { icon: 'book-lock-outline', title: 'Prayer qada ledger and analytics', body: 'Make up missed prayers and see your real progress.' },
];

export default function Paywall() {
  const { feature } = useLocalSearchParams<{ feature?: FeatureId }>();
  const { status, trialDaysLeft, hasUsedTrial, startTrial, purchase, restore, reset } = useEntitlement();
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen>
      <Row style={{ justifyContent: 'flex-end' }}>
        <IconButton icon="close" onPress={close} />
      </Row>
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <LogoMark size={88} />
        <Pill label="Tariq+" tone="gold" icon="star-four-points" center />
        <T v="headlineLg" style={{ textAlign: 'center' }}>Make the most of every night</T>
        {feature && FEATURES[feature] ? (
          <T v="bodyMd" color={colors.textMuted} style={{ textAlign: 'center' }}>
            {FEATURES[feature].title} is part of Tariq+.
          </T>
        ) : null}
      </View>

      <Card variant="raised" style={{ gap: space.md }}>
        {PERKS.map((p) => (
          <Row key={p.title} gap={12} style={{ alignItems: 'flex-start' }}>
            <Icon name={p.icon} size={22} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <T v="bodyMd" style={{ fontFamily: fonts.semibold }}>{p.title}</T>
              <T v="bodySm" color={colors.textMuted}>{p.body}</T>
            </View>
          </Row>
        ))}
      </Card>

      <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>
        Suhoor and iftar times, the fasting and Taraweeh log, fasts to make up, your khatam plan, Quran, azkar, duas and widgets are free.
      </T>

      {status === 'free' ? (
        <>
          {!hasUsedTrial ? (
            <GoldButton
              label={`Start ${TRIAL_DAYS}-day free trial`}
              icon="star-four-points"
              onPress={async () => {
                await startTrial();
                close();
              }}
            />
          ) : (
            <T v="bodySm" color={colors.ember} style={{ textAlign: 'center' }}>Your free trial has ended.</T>
          )}
          <GhostButton
            label="Subscribe (placeholder, no payment)"
            onPress={async () => {
              await purchase();
              close();
            }}
          />
          <GhostButton label="Restore purchases" onPress={restore} />
        </>
      ) : (
        <Card variant="emerald" style={{ alignItems: 'center' }}>
          <Icon name="check-decagram" size={28} color={colors.emeraldBright} />
          <T v="headlineSm">{status === 'trial' ? `Trial active · ${trialDaysLeft} day${trialDaysLeft === 1 ? '' : 's'} left` : 'Tariq+ active'}</T>
        </Card>
      )}

      {__DEV__ ? <GhostButton label="Dev: reset to free tier" tone="ember" onPress={reset} /> : null}
    </Screen>
  );
}
