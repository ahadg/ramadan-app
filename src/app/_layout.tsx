import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Gelasio_400Regular_Italic, Gelasio_600SemiBold, Gelasio_700Bold } from '@expo-google-fonts/gelasio';
import { Lato_400Regular, Lato_400Regular_Italic, Lato_700Bold, Lato_900Black } from '@expo-google-fonts/lato';
import { RedHatMono_500Medium, RedHatMono_600SemiBold } from '@expo-google-fonts/red-hat-mono';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { planReminders, useReminders } from '@/store/reminders';
import { usePlace, useSettings } from '@/store/settings';
import { colors } from '@/theme/tokens';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

// Opening a reminder takes you to its screen.
function useNotificationRoutes(ready: boolean) {
  useEffect(() => {
    if (Platform.OS === 'web' || !ready) return;
    const go = (r?: Notifications.NotificationResponse | null) => {
      const route = r?.notification.request.content.data?.route;
      if (typeof route === 'string') router.push(route as never);
    };
    Notifications.getLastNotificationResponseAsync().then(go).catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, [ready]);
}

/** Keeps the next 7 days of reminders in step with settings and location. */
function ReminderPlanner() {
  const items = useReminders((s) => s.items);
  const place = usePlace();
  const { method, madhab, hijriOffset } = useSettings();
  useEffect(() => {
    planReminders(items, { lat: place.lat, lng: place.lng, method, madhab }, hijriOffset).catch(() => {});
  }, [items, place.lat, place.lng, method, madhab, hijriOffset]);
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
  useNotificationRoutes(loaded);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.void }} />;

  return (
    <SafeAreaProvider>
      <ReminderPlanner />
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.void } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="quran/[surah]" />
        <Stack.Screen name="circle/[id]" />
        <Stack.Screen name="circle/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="day/[n]" />
        <Stack.Screen name="qadr" />
        <Stack.Screen name="duas" />
        <Stack.Screen name="prayer" />
        <Stack.Screen name="settings" />
      </Stack>
    </SafeAreaProvider>
  );
}
