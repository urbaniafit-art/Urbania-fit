import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Card, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function PostDetailScreen() {
  const { palette, spacing, typography } = useTheme();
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
      <Card style={{ marginTop: spacing.xl }}>
        <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{post.authorName}</Text>
        <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.sm }]}>{post.body}</Text>
      </Card>

      <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.xl }]}>
        {strings.community.comments}
      </Text>
      <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
        {commentsLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : comments && comments.length > 0 ? (
          comments.map((c) => (
            <Card key={c.id}>
              <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{c.authorName}</Text>
              <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>{c.body}</Text>
            </Card>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.community.commentsEmpty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
