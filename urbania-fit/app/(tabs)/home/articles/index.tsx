import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ArticlesScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();

  const { data: articles, isLoading, error, refetch } = useQuery({
    queryKey: ['articles'],
    queryFn: () => getRepos().content.listArticles(),
  });

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.articles.title}
      </Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : articles && articles.length > 0 ? (
          articles.map((article) => (
            <Pressable
              key={article.id}
              onPress={() => router.push({ pathname: '/(tabs)/home/articles/[articleId]', params: { articleId: article.id } })}
            >
              <Card>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{article.title}</Text>
                <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                  {article.category} · {article.readMinutes} {strings.articles.readMinutes}
                </Text>
              </Card>
            </Pressable>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.articles.empty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
