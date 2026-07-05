import { isAuthApiError, type Session } from '@supabase/supabase-js';
import { makeRedirectUri } from 'expo-auth-session';
import * as QueryParams from 'expo-auth-session/build/QueryParams';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';
import { ensureLocalUser } from './ensureLocalUser';
import { AuthError, EmailAlreadyRegisteredError, IAuthService, InvalidCredentialsError } from './authService';

WebBrowser.maybeCompleteAuthSession();

function mapAuthError(e: unknown): Error {
  if (isAuthApiError(e)) {
    if (e.code === 'invalid_credentials' || e.code === 'email_not_confirmed') return new InvalidCredentialsError();
    if (e.code === 'email_exists' || e.code === 'user_already_exists') return new EmailAlreadyRegisteredError();
    return new AuthError(e.message);
  }
  return e instanceof Error ? e : new AuthError(String(e));
}

/** Ruta a la que vuelve el navegador tras OAuth / link de recovery. */
function redirectTo(path?: string): string {
  if (Platform.OS === 'web') {
    return path ? `${window.location.origin}/${path}` : window.location.origin;
  }
  return makeRedirectUri(path ? { path } : undefined);
}

/**
 * Toma la URL de callback de OAuth/recovery (con tokens en el fragmento o query),
 * y establece la sesión de supabase-js a partir de ella. Receta oficial:
 * https://supabase.com/docs/guides/auth/native-mobile-deep-linking
 */
export async function createSessionFromUrl(url: string): Promise<Session | null> {
  const { params, errorCode } = QueryParams.getQueryParams(url);
  if (errorCode) throw new AuthError(errorCode);

  const { access_token, refresh_token } = params;
  if (!access_token) return null;

  const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error) throw mapAuthError(error);
  return data.session;
}

export const supabaseAuthService: IAuthService = {
  async register({ email, password, name }): Promise<{ userId: string }> {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { name } },
    });
    if (error) throw mapAuthError(error);
    // Con "Confirm email" desactivado en el dashboard signUp devuelve sesión.
    if (!data.session || !data.user) {
      throw new AuthError('Registro creado pero sin sesión: revisar que "Confirm email" esté desactivado en Supabase.');
    }
    await ensureLocalUser(data.user);
    return { userId: data.user.id };
  },

  async login({ email, password }): Promise<{ userId: string }> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw mapAuthError(error);
    await ensureLocalUser(data.user);
    return { userId: data.user.id };
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw mapAuthError(error);
  },

  async getCurrentUserId(): Promise<string | null> {
    const { data } = await supabase.auth.getSession();
    return data.session?.user.id ?? null;
  },

  async changePassword(_userId, { oldPassword, newPassword }): Promise<void> {
    // Supabase no verifica la contraseña vieja en updateUser: re-autenticamos
    // primero para preservar la semántica actual de la pantalla de settings.
    const { data: sessionData } = await supabase.auth.getSession();
    const email = sessionData.session?.user.email;
    if (!email) throw new AuthError('No hay sesión activa.');

    const { error: reauthError } = await supabase.auth.signInWithPassword({ email, password: oldPassword });
    if (reauthError) throw new InvalidCredentialsError();

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw mapAuthError(error);
  },

  async signInWithGoogle(): Promise<{ userId: string } | null> {
    if (Platform.OS === 'web') {
      // Redirect de página completa: la sesión llega al volver, vía
      // detectSessionInUrl + onAuthStateChange (authStore).
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectTo() },
      });
      if (error) throw mapAuthError(error);
      return null;
    }

    const redirect = redirectTo();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirect, skipBrowserRedirect: true },
    });
    if (error) throw mapAuthError(error);

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirect);
    if (result.type !== 'success') return null; // canceló o cerró el navegador

    const session = await createSessionFromUrl(result.url);
    if (!session) return null;

    await ensureLocalUser(session.user);
    return { userId: session.user.id };
  },

  async requestPasswordReset(email): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: redirectTo('set-password'),
    });
    if (error) throw mapAuthError(error);
  },

  async updatePassword(newPassword): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw mapAuthError(error);
  },

  async hasPasswordProvider(): Promise<boolean> {
    const { data } = await supabase.auth.getSession();
    const providers = (data.session?.user.app_metadata?.providers as string[] | undefined) ?? [];
    return providers.includes('email');
  },
};
