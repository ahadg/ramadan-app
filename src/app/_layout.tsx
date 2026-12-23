import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Gelasio_400Regular_Italic, Gelasio_600SemiBold, Gelasio_700Bold } from '@expo-google-fonts/gelasio';
import { Lato_400Regular, Lato_400Regular_Italic, Lato_700Bold, Lato_900Black } from '@expo-google-fonts/lato';
import { RedHatMono_500Medium, RedHatMono_600SemiBold } from '@expo-google-fonts/red-hat-mono';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlarmLaunch } from '@/components/AlarmLaunch';
import { AnimatedSplash, SPLASH_BG } from '@/components/AnimatedSplash';
import { BuddyStreakEngine } from '@/components/BuddyStreaks';
import { WidgetUpdater } from '@/widgets/WidgetUpdater';
import { DevotionProvider } from '@/data/DevotionContext';
import { useOnboarding } from '@/data/onboarding';
import { useReminderPlan } from '@/data/reminderPlan';
import { PrayerProvider } from '@/data/PrayerContext';
import { usePrayerSettings } from '@/data/prayerSettings';
import { SocialProvider } from '@/data/social';
import { TahajjudProvider } from '@/data/TahajjudContext';
import { useAccount } from '@/server/account';
import { startSync, useSync } from '@/server/sync';
import { planReminders } from '@/store/reminders';
import { colors } from '@/theme/tokens';

// Keep the native splash up until the app, or on the first launch the animated intro, can be shown.
SplashScreen.preventAutoHideAsync().catch(() => {});

// Opening a reminder or alarm takes you to its screen (e.g. /azkar/morning, /tahajjud).
function useNotificationRoutes(ready: boolean) {
  useEffect(() => {
    if (Platform.OS === 'web' || !ready) return;
    const go = (r?: Notifications.NotificationResponse | null) => {
      const data = r?.notification.request.content.data;
      // Friend streak pushes from the server carry a type instead of a route.
      const route =
        data?.route ??
        (data?.type === 'message' && typeof data.friendId === 'string'
          ? `/chat/${data.friendId}` // a chat message from a friend
          : data?.type === 'salam'
            ? '/ummah?section=nearby' // someone sent salam: the requests are at the top of Find Members
            : data?.type === 'friendAccepted' && typeof data.friendId === 'string'
              ? `/member/${data.friendId}`
          : ['friendDone', 'atRisk', 'morning', 'streakRequest', 'streakAccepted'].includes(String(data?.type))
            ? '/buddies'
            : undefined);
      if (typeof route === 'string') router.push(route as never);
    };
    Notifications.getLastNotificationResponseAsync().then(go).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, [ready]);
}

/** Keeps the next days of reminders in step with your settings, place and record. */
function ReminderPlanner() {
  const { items, options } = useReminderPlan();
  const { place, method, asr, highLat, offsets } = usePrayerSettings();
  const [wakes, setWakes] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setWakes((n) => n + 1));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    const id = setTimeout(() => planReminders(items, options).catch(() => {}), 1000);
    return () => clearTimeout(id);
  }, [items, options.hijriOffset, options.fitrPaid, options.qadaLeft, place, method, asr, highLat, offsets, wakes]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** True once a persisted store (the saved account, onboarding seen) has been read from the phone. */
function useHydrated(store: { persist: { hasHydrated: () => boolean; onFinishHydration: (fn: () => void) => () => void } }) {
  const [ready, setReady] = useState(store.persist.hasHydrated());
  useEffect(() => (ready ? undefined : store.persist.onFinishHydration(() => setReady(true))), [ready, store]);
  return ready;
}

/** The animated intro plays on the first launch only, ever. `null` while the phone is still being asked. */
const INTRO_KEY = 'noor.introSeen.v1';
function useIntro() {
  const [seen, setSeen] = useState<boolean | null>(null);
  const [shown, setShown] = useState(false); // the first screen is drawn
  useEffect(() => {
    AsyncStorage.getItem(INTRO_KEY).then((v) => setSeen(v === '1')).catch(() => setSeen(true));
    // Safety net: never leave the native splash stuck.
    const id = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 4000);
    return () => clearTimeout(id);
  }, []);
  // Later launches: the native splash opens straight into the app.
  useEffect(() => {
    if (seen && shown) SplashScreen.hideAsync().catch(() => {});
  }, [seen, shown]);
  const onShown = useCallback(() => setShown(true), []);
  const finish = useCallback(() => {
    AsyncStorage.setItem(INTRO_KEY, '1').catch(() => {});
    setSeen(true);
  }, []);
  return { seen, finish, onShown };
}

/** Sits next to the navigator and reports once the first screen has been drawn, so the splash never opens onto an empty view. */
function FirstFrame({ onShown }: { onShown: () => void }) {
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(onShown);
    });
    return () => cancelAnimationFrame(id);
  }, [onShown]);
  return null;
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Lato_400Regular,
    Lato_400Regular_Italic,
    Lato_700Bold,
    Lato_900Black,
    Gelasio_600SemiBold,
    Gelasio_700Bold,
    Gelasio_400Regular_Italic,
    RedHatMono_500Medium,
    RedHatMono_600SemiBold,
    AmiriQuran_400Regular,
  });
  const accountReady = useHydrated(useAccount);
  const onboardingReady = useHydrated(useOnboarding);
  const { seen, guest } = useOnboarding();
  const signedIn = !!useAccount((a) => a.userId);
  const inside = signedIn || guest;
  const ready = loaded && accountReady && onboardingReady;
  useNotificationRoutes(ready && inside);
  const intro = useIntro();
  // Saved data was replaced by a sync or another account: the providers read it again.
  const epoch = useSync((s) => s.epoch);
  useEffect(() => (accountReady && signedIn ? startSync() : undefined), [accountReady, signedIn]);

  return (
    <View style={{ flex: 1, backgroundColor: intro.seen && ready ? colors.void : SPLASH_BG }}>
      {ready ? <AppTree key={epoch} signedIn={signedIn} inside={inside} seen={seen} onShown={intro.onShown} /> : null}
      {intro.seen === false ? <AnimatedSplash ready={ready} onDone={intro.finish} /> : null}
    </View>
  );
}

function AppTree({ signedIn, inside, seen, onShown }: { signedIn: boolean; inside: boolean; seen: boolean; onShown: () => void }) {
  const still = useReducedMotion();
  const userId = useAccount((a) => a.userId);
  // Nothing is sent for an account until the record on this phone is known to be theirs.
  const mine = useSync((s) => s.owner) === userId;
  return (
    <SafeAreaProvider>
      <PrayerProvider>
        <SocialProvider>
          <DevotionProvider>
            <TahajjudProvider>
              {inside ? (
                <>
                  <AlarmLaunch />
                  <ReminderPlanner />
                  <WidgetUpdater />
                </>
              ) : null}
              {signedIn && mine ? <BuddyStreakEngine /> : null}
              <StatusBar style="light" />
              <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.void }, animation: still ? 'fade' : Platform.OS === 'android' ? 'fade_from_bottom' : 'default' }}>
                {/* Ramadan itself works without an account. Add every new screen to one of these first two groups. */}
                <Stack.Protected guard={inside}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="fasting" />
                  <Stack.Screen name="taraweeh" />
                  <Stack.Screen name="giving" />
                  <Stack.Screen name="qadr" options={{ animation: 'fade' }} />
                  <Stack.Screen name="ashra" />
                  <Stack.Screen name="fasting-faq" />
                  <Stack.Screen name="day/[n]" />
                  <Stack.Screen name="duas" />
                  <Stack.Screen name="family" />
                  <Stack.Screen name="circle/[id]" />
                  <Stack.Screen name="circle/new" options={{ presentation: 'modal' }} />
                  <Stack.Screen name="prayer" />
                  <Stack.Screen name="prayer-settings" />
                  <Stack.Screen name="prayer-setup" />
                  <Stack.Screen name="qada" />
                  <Stack.Screen name="qibla" />
                  <Stack.Screen name="calendar" />
                  <Stack.Screen name="tahajjud" options={{ animation: 'fade' }} />
                  <Stack.Screen name="wake-task" options={{ gestureEnabled: false }} />
                  <Stack.Screen name="tasbih" />
                  <Stack.Screen name="sakinah" />
                  <Stack.Screen name="azkar/index" />
                  <Stack.Screen name="azkar/[id]" />
                  <Stack.Screen name="quran/setup" />
                  <Stack.Screen name="quran/khatam" />
                  <Stack.Screen name="quran/[surah]" />
                  <Stack.Screen name="reciters" />
                  <Stack.Screen name="live" />
                  <Stack.Screen name="profile" />
                  <Stack.Screen name="settings" />
                  <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
                </Stack.Protected>
                {/* Other people: these need an account. */}
                <Stack.Protected guard={signedIn}>
                  <Stack.Screen name="messages" />
                  <Stack.Screen name="buddies" />
                  <Stack.Screen name="chat/[id]" />
                  <Stack.Screen name="member/[id]" />
                </Stack.Protected>
                <Stack.Protected guard={!inside && !seen}>
                  <Stack.Screen name="onboarding" />
                </Stack.Protected>
                <Stack.Protected guard={!inside && seen}>
                  <Stack.Screen name="sign-in" />
                </Stack.Protected>
              </Stack>
              <FirstFrame onShown={onShown} />
            </TahajjudProvider>
          </DevotionProvider>
        </SocialProvider>
      </PrayerProvider>
    </SafeAreaProvider>
  );
}
