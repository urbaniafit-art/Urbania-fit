import { Stack } from 'expo-router';

import { ThemeProvider } from '@/theme';

export default function OnboardingLayout() {
  return (
    <ThemeProvider gender={null}>
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}
