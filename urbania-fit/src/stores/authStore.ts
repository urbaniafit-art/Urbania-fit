import { router } from 'expo-router';
import { create } from 'zustand';

import * as SecureStore from '@/lib/secureStore';
import { supabase } from '@/lib/supabase';
import { authService } from '@/auth';
import { ensureLocalUser } from '@/auth/ensureLocalUser';

const ONBOARDED_KEY = 'urbania_fit_has_onboarded';

interface AuthState {
  status: 'unknown' | 'signed_out' | 'signed_in';
  userId: string | null;
  hasOnboarded: boolean;
  error: string | null;
  /** Lee la sesión persistida al abrir la app. Llamar una vez desde el layout raíz. */
  bootstrap: () => Promise<void>;
  register: (input: { email: string; password: string; name: string }) => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  /** Devuelve el userId si la sesión quedó lista acá (nativo); null si sigue en el navegador (web) o canceló. */
  signInWithGoogle: () => Promise<string | null>;
  logout: () => Promise<void>;
  markOnboarded: () => Promise<void>;
}

let authListenerAttached = false;

export const useAuthStore = create<AuthState>((set) => ({
  status: 'unknown',
  userId: null,
  hasOnboarded: false,
  error: null,

  async bootstrap() {
    // En web la sesión de un redirect OAuth / link de recovery llega asíncrona
    // (detectSessionInUrl) después de cargar la página: sin este listener el
    // login con Google en web nunca actualizaría el estado.
    if (!authListenerAttached) {
      authListenerAttached = true;
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' && session) {
          // No await de otras llamadas supabase dentro del callback (deadlock
          // conocido de supabase-js); ensureLocalUser solo toca SQLite local.
          void ensureLocalUser(session.user).then(() => {
            set({ status: 'signed_in', userId: session.user.id });
          });
        } else if (event === 'SIGNED_OUT') {
          set({ status: 'signed_out', userId: null });
        } else if (event === 'PASSWORD_RECOVERY') {
          router.replace('/(auth)/set-password');
        }
      });
    }

    const [userId, onboardedFlag] = await Promise.all([
      authService.getCurrentUserId(),
      SecureStore.getItemAsync(ONBOARDED_KEY),
    ]);
    set({ status: userId ? 'signed_in' : 'signed_out', userId, hasOnboarded: onboardedFlag === '1' });
  },

  async register(input) {
    set({ error: null });
    try {
      const { userId } = await authService.register(input);
      set({ status: 'signed_in', userId });
    } catch (e) {
      set({ error: (e as Error).message });
      throw e;
    }
  },

  async login(input) {
    set({ error: null });
    try {
      const { userId } = await authService.login(input);
      set({ status: 'signed_in', userId });
    } catch (e) {
      set({ error: (e as Error).message });
      throw e;
    }
  },

  async signInWithGoogle() {
    set({ error: null });
    try {
      const result = await authService.signInWithGoogle();
      if (!result) return null; // redirect web en curso, o el usuario canceló
      set({ status: 'signed_in', userId: result.userId });
      return result.userId;
    } catch (e) {
      set({ error: (e as Error).message });
      throw e;
    }
  },

  async logout() {
    await authService.logout();
    set({ status: 'signed_out', userId: null });
  },

  async markOnboarded() {
    await SecureStore.setItemAsync(ONBOARDED_KEY, '1');
    set({ hasOnboarded: true });
  },
}));
