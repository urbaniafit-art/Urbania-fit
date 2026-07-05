import * as Crypto from 'expo-crypto';
import * as SecureStore from '@/lib/secureStore';

import { getRepos } from '@/data/repositories';
import { AuthError, EmailAlreadyRegisteredError, IAuthService, InvalidCredentialsError } from './authService';

const SESSION_KEY = 'urbania_fit_session_user_id';

/**
 * Auth 100% local, sin red: pensada para el swap a Supabase Auth (Google)
 * más adelante sin tocar pantallas (mismo IAuthService). El hash usa el email
 * como sal por-usuario — suficiente para un mock que nunca sale del
 * dispositivo; NO reusar este esquema si se persiste en un backend real.
 */
async function hashPassword(email: string, password: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${email.toLowerCase()}:${password}`);
}

/**
 * Conservado como referencia tras el swap a Supabase Auth. Ya no implementa
 * IAuthService completo (faltan signInWithGoogle / requestPasswordReset /
 * updatePassword / hasPasswordProvider) y nadie lo importa.
 */
type LocalAuthService = Pick<IAuthService, 'register' | 'login' | 'logout' | 'getCurrentUserId' | 'changePassword'> & {
  resetPasswordByEmail(email: string, newPassword: string): Promise<void>;
};

export const localAuthService: LocalAuthService = {
  async register({ email, password, name }): Promise<{ userId: string }> {
    const repos = getRepos();
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await repos.user.getUserByEmail(normalizedEmail);
    if (existing) throw new EmailAlreadyRegisteredError();

    const passwordHash = await hashPassword(normalizedEmail, password);
    const user = await repos.user.createUser({ email: normalizedEmail, passwordHash, name });
    await SecureStore.setItemAsync(SESSION_KEY, user.id);
    return { userId: user.id };
  },

  async login({ email, password }): Promise<{ userId: string }> {
    const repos = getRepos();
    const normalizedEmail = email.trim().toLowerCase();

    const user = await repos.user.getUserByEmail(normalizedEmail);
    if (!user) throw new InvalidCredentialsError();

    const storedHash = await repos.user.getPasswordHash(user.id);
    const attemptHash = await hashPassword(normalizedEmail, password);
    if (storedHash !== attemptHash) throw new InvalidCredentialsError();

    await SecureStore.setItemAsync(SESSION_KEY, user.id);
    return { userId: user.id };
  },

  async logout(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  },

  async getCurrentUserId(): Promise<string | null> {
    return SecureStore.getItemAsync(SESSION_KEY);
  },

  async changePassword(userId, { oldPassword, newPassword }): Promise<void> {
    const repos = getRepos();
    const user = await repos.user.getUserById(userId);
    if (!user) throw new AuthError('Usuario no encontrado.');

    const storedHash = await repos.user.getPasswordHash(userId);
    const attemptHash = await hashPassword(user.email, oldPassword);
    if (storedHash !== attemptHash) throw new InvalidCredentialsError();

    const newHash = await hashPassword(user.email, newPassword);
    await repos.user.updatePasswordHash(userId, newHash);
  },

  async resetPasswordByEmail(email, newPassword): Promise<void> {
    const repos = getRepos();
    const normalizedEmail = email.trim().toLowerCase();
    const user = await repos.user.getUserByEmail(normalizedEmail);
    if (!user) throw new InvalidCredentialsError();

    const newHash = await hashPassword(normalizedEmail, newPassword);
    await repos.user.updatePasswordHash(user.id, newHash);
  },
};
