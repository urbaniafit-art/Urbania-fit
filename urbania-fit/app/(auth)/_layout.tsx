import { Stack } from 'expo-router';

import { ThemeProvider } from '@/theme';

export default function AuthLayout() {
  return (
    <ThemeProvider gender={null}>
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}
