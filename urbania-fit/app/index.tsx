import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

/**
 * Decide la ruta inicial: onboarding (primera vez) → auth → setup (que a su
 * vez resuelve el primer paso pendiente o redirige a tabs si ya está
 * completo). No renderiza UI propia más allá del loader mientras decide.
 */
export default function RootIndexScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const hasOnboarded = useAuthStore((s) => s.hasOnboarded);
  const bootstrap = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (status === 'unknown') return;
    if (status === 'signed_out') {
      router.replace(hasOnboarded ? '/(auth)/login' : '/(onboarding)/carousel');
      return;
    }
    router.replace('/(setup)');
  }, [status, hasOnboarded, router]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={palette.primary} />
    </View>
  );
}
