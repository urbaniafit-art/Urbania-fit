import { Stack } from 'expo-router';

import { useProfileStore } from '@/stores/profileStore';
import { ThemeProvider } from '@/theme';

export default function SetupLayout() {
  const gender = useProfileStore((s) => s.profile?.gender ?? null);

  return (
    <ThemeProvider gender={gender}>
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}
