import { useQuery, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button, Card, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

export default function NotificationsCenterScreen() {
  const { palette, spacing, typography } = useTheme();
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();

  const { data: notifications } = useQuery({
    queryKey: ['app-notifications', userId],
    queryFn: () => getRepos().notifications.list(userId),
  });

  async function markRead(id: string) {
    await getRepos().notifications.markRead(id);
    queryClient.invalidateQueries({ queryKey: ['app-notifications', userId] });
  }

  async function markAllRead() {
    await getRepos().notifications.markAllRead(userId);
    queryClient.invalidateQueries({ queryKey: ['app-notifications', userId] });
  }

  const hasUnread = notifications?.some((n) => !n.read) ?? false;

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl }}>
        <Text style={[typography.h1, { color: palette.textPrimary }]}>{strings.notificationsCenter.title}</Text>
      </View>

      {hasUnread ? (
        <View style={{ marginTop: spacing.md }}>
          <Button label={strings.notificationsCenter.markAllRead} variant="secondary" onPress={markAllRead} />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {notifications && notifications.length > 0 ? (
          notifications.map((n) => (
            <Pressable key={n.id} onPress={() => markRead(n.id)}>
              <Card style={{ opacity: n.read ? 0.6 : 1 }}>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{n.title}</Text>
                <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>{n.body}</Text>
              </Card>
            </Pressable>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.notificationsCenter.empty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
