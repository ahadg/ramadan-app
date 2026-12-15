// Whether this phone has seen the first-launch onboarding. Kept on the phone,
// not the account, so signing out later goes straight to sign-in.
// `startMode` is only in memory: it tells sign-in which form to open right
// after onboarding ("Create my account" or "Sign in").
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Mode = 'signin' | 'signup';

export const useOnboarding = create<{ seen: boolean; /** using the app without an account */ guest: boolean; startMode: Mode; finish: (mode: Mode) => void }>()(
  persist((set) => ({ seen: false, guest: false, startMode: 'signin', finish: (startMode) => set({ seen: true, startMode }) }), {
    name: 'tariq.onboarding.v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ seen, guest }) => ({ seen, guest }),
  }),
);
