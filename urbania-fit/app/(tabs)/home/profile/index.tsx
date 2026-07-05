import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

function ProfileRow({
  icon,
  label,
  danger,
  showDivider,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  danger?: boolean;
  showDivider?: boolean;
  onPress: () => void;
}) {
  const { palette, spacing } = useTheme();
  return (
    <>
      <Pressable onPress={onPress} style={{ padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: palette.primaryDark,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={icon} size={20} color={danger ? palette.danger : palette.highlight} />
        </View>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: danger ? palette.danger : palette.textPrimary }}>
          {label}
        </Text>
        {!danger ? <Ionicons name="chevron-forward" size={17} color={palette.textMuted} /> : null}
      </Pressable>
      {showDivider ? <View style={{ height: 0.5, backgroundColor: palette.border, marginHorizontal: spacing.md }} /> : null}
    </>
  );
}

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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.profile.title}
        </Text>
      </View>

      <View style={{ alignItems: 'center', marginTop: spacing.md, gap: spacing.sm }}>
        <View
          style={{
            width: 104,
            height: 104,
            borderRadius: 52,
            backgroundColor: palette.surfaceCard,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="person" color={palette.highlight} size={48} />
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={[typography.h3, { color: palette.textPrimary, fontSize: 22 }]}>{user?.name}</Text>
          <Text style={[typography.caption, { color: palette.textSecondary }]}>{user?.email}</Text>
        </View>
      </View>

      <View style={{ marginTop: spacing.xl, backgroundColor: palette.surfaceCard, borderRadius: radii.xl, overflow: 'hidden' }}>
        <ProfileRow
          icon="person-outline"
          label={strings.profile.editTitle}
          showDivider
          onPress={() => router.push('/(tabs)/home/profile/edit')}
        />
        <ProfileRow
          icon="settings-outline"
          label={strings.profile.settingsLink}
          showDivider
          onPress={() => router.push('/(tabs)/home/profile/settings')}
        />
        <ProfileRow
          icon="notifications-outline"
          label={strings.profile.notificationsLink}
          showDivider
          onPress={() => router.push('/(tabs)/home/profile/notifications')}
        />
        <ProfileRow
          icon="log-out-outline"
          label={strings.profile.logoutButton}
          danger
          onPress={confirmLogout}
        />
      </View>

      {profile?.gender ? (
        <Text style={[typography.caption, { color: palette.textSecondary, textAlign: 'center', marginTop: spacing.lg }]}>
          {profile.gender === 'femenino' ? 'Perfil femenino' : 'Perfil masculino'}
        </Text>
      ) : null}
    </ScreenContainer>
  );
}
