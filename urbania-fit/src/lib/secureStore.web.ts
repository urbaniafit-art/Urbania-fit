/**
 * QA-only shim: expo-secure-store's web platform module is an unimplemented
 * stub (`export default {}`) in SDK 57 — there is no Keychain/Keystore
 * equivalent on web. URBANIA FIT only targets Android + iOS; this file
 * exists solely so the app can be smoke-tested in a browser on machines
 * without an Android emulator. Backed by localStorage, not secure storage —
 * never reachable on the real target platforms (Metro picks this file only
 * when bundling for web).
 */
export async function getItemAsync(key: string): Promise<string | null> {
  return globalThis.localStorage?.getItem(key) ?? null;
}

export async function setItemAsync(key: string, value: string): Promise<void> {
  globalThis.localStorage?.setItem(key, value);
}

export async function deleteItemAsync(key: string): Promise<void> {
  globalThis.localStorage?.removeItem(key);
}
