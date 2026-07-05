import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Card, Pill, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function ProfileScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const logout = useAuthStore((s) => s.logout);
  const profile = useProfileStore((s) => s.profile);

  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getRepos().user.getUserById(userId),
  });

  function confirmLogout() {
    Alert.alert(strings.profile.logoutConfirmTitle, strings.profile.logoutConfirmBody, [
      { text: strings.common.cancel, style: 'cancel' },
      {
        text: strings.profile.logoutButton,
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{strings.profile.title}</Text>

      <Card style={{ marginTop: spacing.xl, alignItems: 'center' }}>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: radii.pill,
            backgroundColor: palette.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="person" color={palette.highlight} size={36} />
        </View>
        <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.md }]}>{user?.name}</Text>
        <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>{user?.email}</Text>
        {profile?.gender ? (
          <Pill label={profile.gender} tone="highlight" style={{ marginTop: spacing.sm }} />
        ) : null}
      </Card>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <Pressable onPress={() => router.push('/(tabs)/home/profile/edit')}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="create-outline" color={palette.textPrimary} size={20} />
              <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{strings.profile.editTitle}</Text>
            </View>
          </Card>
        </Pressable>

        <Pressable onPress={() => router.push('/(tabs)/home/profile/settings')}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="settings-outline" color={palette.textPrimary} size={20} />
              <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{strings.profile.settingsLink}</Text>
            </View>
          </Card>
        </Pressable>

        <Pressable onPress={() => router.push('/(tabs)/home/profile/notifications')}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="notifications-outline" color={palette.textPrimary} size={20} />
              <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{strings.profile.notificationsLink}</Text>
            </View>
          </Card>
        </Pressable>

        <Pressable onPress={confirmLogout}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Ionicons name="log-out-outline" color={palette.danger} size={20} />
              <Text style={[typography.bodyStrong, { color: palette.danger }]}>{strings.profile.logoutButton}</Text>
            </View>
          </Card>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
