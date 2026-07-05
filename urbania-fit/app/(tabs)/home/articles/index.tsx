import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { getImageSource } from '@/assets/imageMap';
import { BackButton, ErrorState, ScreenContainer } from '@/components/ui';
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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.articles.title}
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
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
                style={{
                  backgroundColor: palette.surfaceCard,
                  borderRadius: radii.xl,
                  padding: spacing.sm,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                }}
              >
                {imageSource ? (
                  <Image source={imageSource} style={{ width: 88, height: 88, borderRadius: 14 }} resizeMode="cover" />
                ) : (
                  <View
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: 14,
                      backgroundColor: palette.surface,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="document-text-outline" size={26} color={palette.textMuted} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary, lineHeight: 21 }]}>
                    {article.title}
                  </Text>
                  <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 4 }]}>
                    {article.readMinutes} {strings.articles.readMinutes}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={palette.textMuted} />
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
