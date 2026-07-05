import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function CommunityScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();

  const { data: posts, isLoading, error, refetch } = useQuery({
    queryKey: ['community_posts'],
    queryFn: () => getRepos().content.listCommunityPosts(),
  });

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl }}>
        <Text style={[typography.h1, { color: palette.textPrimary }]}>{strings.community.title}</Text>
        <Pressable onPress={() => router.push('/(tabs)/home/community/challenges')}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.xs,
              backgroundColor: palette.surfaceCard,
              borderRadius: radii.pill,
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
            }}
          >
            <Ionicons name="trophy" color={palette.highlight} size={16} />
            <Text style={[typography.label, { color: palette.textPrimary }]}>{strings.community.challengesTab}</Text>
          </View>
        </Pressable>
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : posts && posts.length > 0 ? (
          posts.map((post) => (
            <Pressable
              key={post.id}
              onPress={() => router.push({ pathname: '/(tabs)/home/community/post/[postId]', params: { postId: post.id } })}
            >
              <Card>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{post.authorName}</Text>
                <Text
                  style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}
                  numberOfLines={3}
                >
                  {post.body}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm }}>
                  <Ionicons name="heart" color={palette.accent} size={14} />
                  <Text style={[typography.caption, { color: palette.textMuted }]}>{post.likes}</Text>
                </View>
              </Card>
            </Pressable>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.community.postEmpty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
