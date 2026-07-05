import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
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

export default function PostDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const { postId } = useLocalSearchParams<{ postId: string }>();

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['community_posts'],
    queryFn: () => getRepos().content.listCommunityPosts(),
  });
  const post = posts?.find((p) => p.id === postId);

  const { data: comments, isLoading: commentsLoading } = useQuery({
    queryKey: ['community_comments', postId],
    queryFn: () => getRepos().content.listCommunityComments(postId!),
    enabled: !!postId,
  });

  if (postsLoading || !post) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          Publicación
        </Text>
      </View>

      <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, marginTop: spacing.md, gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: palette.primaryDark,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '700', color: palette.highlight }}>{initials(post.authorName)}</Text>
          </View>
          <View>
            <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{post.authorName}</Text>
            <Text style={{ fontSize: 13, color: palette.textMuted }}>{new Date(post.createdAt).toLocaleString()}</Text>
          </View>
        </View>
        <Text style={[typography.body, { color: palette.textPrimary, lineHeight: 25 }]}>{post.body}</Text>
      </View>

      <Text style={[typography.bodyStrong, { color: palette.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm }]}>
        {comments?.length ?? 0} {strings.community.comments}
      </Text>
      <View style={{ gap: spacing.sm }}>
        {commentsLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : comments && comments.length > 0 ? (
          comments.map((c) => (
            <View
              key={c.id}
              style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: palette.primaryDark,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: palette.highlight }}>
                    {initials(c.authorName)}
                  </Text>
                </View>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary, fontSize: 14 }]}>{c.authorName}</Text>
              </View>
              <Text style={{ fontSize: 15, color: palette.textSecondary, lineHeight: 22 }}>{c.body}</Text>
            </View>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.community.commentsEmpty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
