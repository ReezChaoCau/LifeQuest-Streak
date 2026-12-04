import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { supabase } from '@/data/supabase/client';
import { defaultStreakReminder } from '@/domain/services/streakService';
import { resetBootstrap } from '@/game/bootstrap';
import { refreshStreakReminders } from '@/game/streak/streakReminders';
import { useStreakStore } from '@/stores/streakStore';

interface AuthState {
  ready: boolean;
  session: Session | null;
  user: User | null;
  setSession: (session: Session | null) => void;
  markReady: () => void;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  ready: false,
  session: null,
  user: null,
  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
    }),
  markReady: () => set({ ready: true }),
  signOut: async () => {
    await supabase.auth.signOut();
    resetBootstrap();
    // The next account must not inherit this account's streak or its reminders.
    useStreakStore.getState().reset();
    await refreshStreakReminders(null, defaultStreakReminder());
    set({ session: null, user: null });
  },
}));

export async function initAuthListener(): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  useAuthStore.getState().setSession(session);
  useAuthStore.getState().markReady();

  supabase.auth.onAuthStateChange((_event, nextSession) => {
    useAuthStore.getState().setSession(nextSession);
  });
}
