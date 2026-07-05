import { useQuery, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

export default function NotificationsCenterScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.notificationsCenter.title}
        </Text>
      </View>

      {hasUnread ? (
        <Pressable onPress={markAllRead} style={{ alignSelf: 'flex-end', marginTop: spacing.md }}>
          <Text style={[typography.bodyStrong, { color: palette.accent, fontSize: 15 }]}>
            {strings.notificationsCenter.markAllRead}
          </Text>
        </Pressable>
      ) : null}

      <View style={{ marginTop: spacing.md, gap: spacing.md }}>
        {notifications && notifications.length > 0 ? (
          notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => markRead(n.id)}
              style={{
                backgroundColor: palette.surfaceCard,
                borderRadius: radii.xl,
                padding: spacing.md,
                flexDirection: 'row',
                gap: spacing.sm,
                alignItems: 'flex-start',
                opacity: n.read ? 0.75 : 1,
                borderWidth: n.read ? 0 : 1,
                borderColor: palette.primary,
              }}
            >
              {!n.read ? (
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: palette.highlight,
                    marginTop: 6,
                  }}
                />
              ) : (
                <View style={{ width: 10 }} />
              )}
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{n.title}</Text>
                <Text style={[typography.caption, { color: palette.textSecondary, lineHeight: 20 }]}>{n.body}</Text>
                <Text style={{ fontSize: 13, color: palette.textMuted }}>
                  {new Date(n.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </Pressable>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.notificationsCenter.empty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
