// Messages tab: conversations with friends (free).
import { router } from 'expo-router';
import { MessagesList } from '@/components/MessagesList';
import { AppHeader, IconButton, Screen } from '@/components/ui';
import { useChatSocket } from '@/server/chatSocket';

export default function MessagesTab() {
  useChatSocket(); // open only while Messages is on screen
  return (
    <Screen>
      <AppHeader
        back
        subtitle="Messages"
        right={<IconButton icon="account-search-outline" onPress={() => router.navigate({ pathname: '/ummah', params: { section: 'nearby' } })} />}
      />
      <MessagesList />
    </Screen>
  );
}
