import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { getImageSource } from '@/assets/imageMap';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ArticlesScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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
          articles.map((article) => {
            const imageSource = getImageSource('article', article.id);
            return (
              <Pressable
                key={article.id}
                onPress={() => router.push({ pathname: '/(tabs)/home/articles/[articleId]', params: { articleId: article.id } })}
              >
                <Card>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                    {imageSource ? (
                      <Image
                        source={imageSource}
                        style={{ width: 56, height: 56, borderRadius: radii.md }}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{article.title}</Text>
                      <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                        {article.category} · {article.readMinutes} {strings.articles.readMinutes}
                      </Text>
                    </View>
                  </View>
                </Card>
              </Pressable>
            );
          })
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.articles.empty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
