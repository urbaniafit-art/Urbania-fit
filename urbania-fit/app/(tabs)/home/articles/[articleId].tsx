import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { getImageSource } from '@/assets/imageMap';
import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

export default function ArticleDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const { articleId } = useLocalSearchParams<{ articleId: string }>();
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();

  const { data: article, isLoading } = useQuery({
    queryKey: ['article', articleId],
    queryFn: () => getRepos().content.getArticleById(articleId!),
    enabled: !!articleId,
  });

  const { data: isFavorite } = useQuery({
    queryKey: ['is-favorite', userId, 'article', articleId],
    queryFn: () => getRepos().favorites.isFavorite(userId, 'article', articleId!),
    enabled: !!articleId,
  });

  async function toggleFavorite() {
    if (!articleId) return;
    await getRepos().favorites.toggleFavorite(userId, 'article', articleId);
    queryClient.invalidateQueries({ queryKey: ['is-favorite', userId, 'article', articleId] });
    queryClient.invalidateQueries({ queryKey: ['favorites', userId, 'article'] });
  }

  if (isLoading || !article) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  const imageSource = getImageSource('article', article.id);

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center' }]}>Artículo</Text>
        <Pressable
          onPress={toggleFavorite}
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
          <Ionicons name={isFavorite ? 'star' : 'star-outline'} size={20} color={palette.highlight} />
        </Pressable>
      </View>

      <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.md }]}>
        {article.category} · {article.readMinutes} {strings.articles.readMinutes}
      </Text>
      <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.xs }]}>{article.title}</Text>

      <View style={{ marginTop: spacing.lg }}>
        {imageSource ? (
          <Image source={imageSource} style={{ width: '100%', height: 170, borderRadius: radii.xl }} resizeMode="cover" />
        ) : null}
      </View>

      <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.lg, lineHeight: 27, fontSize: 18 }]}>
        {article.body}
      </Text>
    </ScreenContainer>
  );
}
