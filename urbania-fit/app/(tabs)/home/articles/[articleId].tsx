import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { Pill, ScreenContainer } from '@/components/ui';
import { getImageSource } from '@/assets/imageMap';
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
      {imageSource ? (
        <Image
          source={imageSource}
          style={{ width: '100%', height: 220, borderRadius: radii.lg, marginTop: spacing.lg }}
          resizeMode="cover"
        />
      ) : null}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: spacing.xl }}>
        <Text style={[typography.h1, { color: palette.textPrimary, flex: 1 }]}>{article.title}</Text>
        <Pressable onPress={toggleFavorite}>
          <Ionicons name={isFavorite ? 'star' : 'star-outline'} color={palette.highlight} size={26} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
        <Pill label={article.category} />
        <Pill label={`${article.readMinutes} ${strings.articles.readMinutes}`} />
      </View>
      <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.xl }]}>{article.body}</Text>
    </ScreenContainer>
  );
}
