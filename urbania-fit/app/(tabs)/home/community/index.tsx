import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { BackButton, ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function CommunityScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();

  const { data: posts, isLoading, error, refetch } = useQuery({
    queryKey: ['community_posts'],
    queryFn: () => getRepos().content.listCommunityPosts(),
  });

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center' }]}>
          {strings.community.title}
        </Text>
        <Pressable
          onPress={() => router.push('/(tabs)/home/community/challenges')}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="trophy-outline" size={20} color={palette.highlight} />
        </Pressable>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : posts && posts.length > 0 ? (
          posts.map((post) => (
            <Pressable
              key={post.id}
              onPress={() => router.push({ pathname: '/(tabs)/home/community/post/[postId]', params: { postId: post.id } })}
              style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, gap: spacing.sm }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: palette.primaryDark,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 15, fontWeight: '700', color: palette.highlight }}>
                    {initials(post.authorName)}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{post.authorName}</Text>
                  <Text style={{ fontSize: 13, color: palette.textMuted }}>
                    {new Date(post.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <Text style={[typography.body, { color: palette.textPrimary, lineHeight: 24 }]} numberOfLines={3}>
                {post.body}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="heart-outline" size={16} color={palette.accent} />
                <Text style={{ fontSize: 14, color: palette.accent, fontWeight: '600' }}>{post.likes} me gusta</Text>
              </View>
            </Pressable>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.community.postEmpty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
