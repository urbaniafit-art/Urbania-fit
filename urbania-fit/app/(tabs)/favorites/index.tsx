import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { ToggleChip } from '@/components/setup/ToggleChip';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

type Tab = 'workout' | 'video' | 'article';

export default function FavoritesScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const [tab, setTab] = useState<Tab>('workout');
  const { index } = useCatalog();

  const { data: favoriteIds, isLoading, error, refetch } = useQuery({
    queryKey: ['favorites', userId, tab],
    queryFn: () => getRepos().favorites.listFavorites(userId, tab),
  });

  const { data: videos } = useQuery({
    queryKey: ['videos'],
    queryFn: () => getRepos().content.listVideos(),
    enabled: tab === 'video',
  });
  const { data: articles } = useQuery({
    queryKey: ['articles'],
    queryFn: () => getRepos().content.listArticles(),
    enabled: tab === 'article',
  });

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.favorites.title}
      </Text>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
        <ToggleChip label={strings.favorites.workoutsTab} selected={tab === 'workout'} onPress={() => setTab('workout')} />
        <ToggleChip label={strings.favorites.videosTab} selected={tab === 'video'} onPress={() => setTab('video')} />
        <ToggleChip label={strings.favorites.articlesTab} selected={tab === 'article'} onPress={() => setTab('article')} />
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : tab === 'workout' ? (
          favoriteIds && favoriteIds.length > 0 ? (
            favoriteIds.map((id) => {
              const exercise = index?.exercisesById.get(id);
              if (!exercise) return null;
              return (
                <Pressable
                  key={id}
                  onPress={() => router.push({ pathname: '/(tabs)/home/workout/exercise/[exerciseId]', params: { exerciseId: id } })}
                >
                  <Card>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{exercise.name}</Text>
                  </Card>
                </Pressable>
              );
            })
          ) : (
            <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.favorites.emptyWorkouts}</Text>
          )
        ) : tab === 'video' ? (
          favoriteIds && favoriteIds.length > 0 && videos ? (
            videos
              .filter((v) => favoriteIds.includes(v.id))
              .map((video) => (
                <Pressable
                  key={video.id}
                  onPress={() => router.push({ pathname: '/(tabs)/home/videos/[videoId]', params: { videoId: video.id } })}
                >
                  <Card>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{video.title}</Text>
                  </Card>
                </Pressable>
              ))
          ) : (
            <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.favorites.emptyVideos}</Text>
          )
        ) : favoriteIds && favoriteIds.length > 0 && articles ? (
          articles
            .filter((a) => favoriteIds.includes(a.id))
            .map((article) => (
              <Pressable
                key={article.id}
                onPress={() => router.push({ pathname: '/(tabs)/home/articles/[articleId]', params: { articleId: article.id } })}
              >
                <Card>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{article.title}</Text>
                </Card>
              </Pressable>
            ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.favorites.emptyArticles}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
