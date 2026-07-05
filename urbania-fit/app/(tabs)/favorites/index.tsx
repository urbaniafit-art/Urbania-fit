import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { getImageSource } from '@/assets/imageMap';
import { EmptyState, ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

type Tab = 'workout' | 'video' | 'article';

function FavTab({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { palette, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        height: 40,
        justifyContent: 'center',
        paddingHorizontal: 18,
        borderRadius: radii.pill,
        backgroundColor: selected ? palette.primary : palette.surface,
        borderWidth: selected ? 0 : 1,
        borderColor: palette.border,
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: selected ? '700' : '600', color: selected ? palette.onPrimary : palette.textSecondary }}>
        {label}
      </Text>
    </Pressable>
  );
}

function FavRow({
  title,
  subtitle,
  imageSource,
  onPress,
}: {
  title: string;
  subtitle?: string;
  imageSource?: ReturnType<typeof getImageSource>;
  onPress: () => void;
}) {
  const { palette, spacing, typography, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: palette.surfaceCard,
        borderRadius: radii.lg,
        padding: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
      }}
    >
      {imageSource ? (
        <Image source={imageSource} style={{ width: 64, height: 64, borderRadius: 14 }} resizeMode="cover" />
      ) : (
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 14,
            backgroundColor: palette.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="image-outline" size={22} color={palette.textMuted} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Ionicons name="star" size={20} color={palette.highlight} />
    </Pressable>
  );
}

export default function FavoritesScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const [tab, setTab] = useState<Tab>('workout');
  const { catalog, index } = useCatalog();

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
      <Text style={[typography.h1, { color: palette.textPrimary }]}>{strings.favorites.title}</Text>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
        <FavTab label={strings.favorites.workoutsTab} selected={tab === 'workout'} onPress={() => setTab('workout')} />
        <FavTab label={strings.favorites.videosTab} selected={tab === 'video'} onPress={() => setTab('video')} />
        <FavTab label={strings.favorites.articlesTab} selected={tab === 'article'} onPress={() => setTab('article')} />
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : tab === 'workout' ? (
          favoriteIds && favoriteIds.length > 0 ? (
            favoriteIds.map((id) => {
              const exercise = index?.exercisesById.get(id);
              if (!exercise) return null;
              const muscleGroup = catalog?.muscleGroups.find((m) => m.id === exercise.primaryMuscleGroupId);
              return (
                <FavRow
                  key={id}
                  title={exercise.name}
                  subtitle={muscleGroup?.name}
                  imageSource={getImageSource('exercise', id)}
                  onPress={() => router.push({ pathname: '/(tabs)/home/workout/exercise/[exerciseId]', params: { exerciseId: id } })}
                />
              );
            })
          ) : (
            <EmptyState
              icon="star-outline"
              title="Aún no tiene favoritos"
              body={strings.favorites.emptyWorkouts}
              actionLabel="Explorar ejercicios"
              onAction={() => router.push('/(tabs)/home/search')}
            />
          )
        ) : tab === 'video' ? (
          favoriteIds && favoriteIds.length > 0 && videos ? (
            videos
              .filter((v) => favoriteIds.includes(v.id))
              .map((video) => (
                <FavRow
                  key={video.id}
                  title={video.title}
                  subtitle={video.category}
                  imageSource={getImageSource('video', video.id)}
                  onPress={() => router.push({ pathname: '/(tabs)/home/videos/[videoId]', params: { videoId: video.id } })}
                />
              ))
          ) : (
            <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.favorites.emptyVideos}</Text>
          )
        ) : favoriteIds && favoriteIds.length > 0 && articles ? (
          articles
            .filter((a) => favoriteIds.includes(a.id))
            .map((article) => (
              <FavRow
                key={article.id}
                title={article.title}
                subtitle={article.category}
                imageSource={getImageSource('article', article.id)}
                onPress={() => router.push({ pathname: '/(tabs)/home/articles/[articleId]', params: { articleId: article.id } })}
              />
            ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.favorites.emptyArticles}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
