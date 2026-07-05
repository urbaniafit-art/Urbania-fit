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

export default function VideoDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const { videoId } = useLocalSearchParams<{ videoId: string }>();
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();

  const { data: video, isLoading } = useQuery({
    queryKey: ['video', videoId],
    queryFn: () => getRepos().content.getVideoById(videoId!),
    enabled: !!videoId,
  });

  const { data: isFavorite } = useQuery({
    queryKey: ['is-favorite', userId, 'video', videoId],
    queryFn: () => getRepos().favorites.isFavorite(userId, 'video', videoId!),
    enabled: !!videoId,
  });

  async function toggleFavorite() {
    if (!videoId) return;
    await getRepos().favorites.toggleFavorite(userId, 'video', videoId);
    queryClient.invalidateQueries({ queryKey: ['is-favorite', userId, 'video', videoId] });
    queryClient.invalidateQueries({ queryKey: ['favorites', userId, 'video'] });
  }

  if (isLoading || !video) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  const minutes = Math.floor(video.durationSeconds / 60);
  const seconds = video.durationSeconds % 60;
  const imageSource = getImageSource('video', video.id);

  return (
    <ScreenContainer>
      <View
        style={{
          height: 220,
          borderRadius: radii.lg,
          backgroundColor: palette.surface,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: spacing.lg,
          overflow: 'hidden',
        }}
      >
        {imageSource ? (
          <Image source={imageSource} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <>
            <Ionicons name="play-circle" color={palette.highlight} size={64} />
            <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.sm }]}>
              {strings.videos.playPlaceholder}
            </Text>
          </>
        )}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: spacing.xl }}>
        <Text style={[typography.h1, { color: palette.textPrimary, flex: 1 }]}>{video.title}</Text>
        <Pressable onPress={toggleFavorite}>
          <Ionicons name={isFavorite ? 'star' : 'star-outline'} color={palette.highlight} size={26} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
        <Pill label={video.category} />
        <Pill label={`${strings.videos.duration}: ${minutes}:${seconds.toString().padStart(2, '0')}`} />
      </View>
    </ScreenContainer>
  );
}
