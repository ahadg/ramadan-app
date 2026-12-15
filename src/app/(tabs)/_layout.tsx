import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BAR_HEIGHT, FloatingTabBar, barBottom, type TabIcon } from '@/components/FloatingTabBar';
import { TabBarInset } from '@/components/tabBarInset';
import { colors } from '@/theme/tokens';
import { useAccount } from '@/server/account';
import { useUnreadCount } from '@/server/unread';
import { useFriendRequests } from '@/server/people';
import { useServerBuddies } from '@/server/buddies';
import { useEffect } from 'react';
import { AppState } from 'react-native';

const TABS: { name: string; title: string; icon: TabIcon }[] = [
  { name: 'index', title: 'Today', icon: { outline: 'moon-waning-crescent', filled: 'moon-waning-crescent' } },
  { name: 'quran', title: 'Quran', icon: { outline: 'book-open-outline', filled: 'book-open-page-variant' } },
  { name: 'ummah', title: 'Together', icon: { outline: 'account-group-outline', filled: 'account-group' } },
  { name: 'dhikr', title: 'Dhikr', icon: { outline: 'hand-heart-outline', filled: 'hand-heart' } },
  { name: 'journey', title: '30 Days', icon: { outline: 'calendar-month-outline', filled: 'calendar-month' } },
];
const ICONS = Object.fromEntries(TABS.map((t) => [t.name, t.icon]));

export default function TabsLayout() {
  const signedIn = !!useAccount((a) => a.userId);
  const unread = useUnreadCount();
  // Check for salam requests on launch and whenever the app comes back.
  useEffect(() => {
    if (!signedIn) return;
    const check = () => {
      useFriendRequests.getState().load();
      useServerBuddies.getState().loadRequests();
    };
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, [signedIn]);
  const insets = useSafeAreaInsets();
  // Tab screens pad their content so nothing hides under the floating bar.
  const inset = BAR_HEIGHT + barBottom(insets.bottom) + 8;

  return (
    <TabBarInset.Provider value={inset}>
      <Tabs
        tabBar={(props) => <FloatingTabBar {...props} icons={ICONS} badges={{ ummah: unread || undefined }} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.void } }}
      >
        {TABS.map((t) => (
          <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title }} />
        ))}
      </Tabs>
    </TabBarInset.Provider>
  );
}
