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
  const durationLabel = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const imageSource = getImageSource('video', video.id);

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center' }]}>Video</Text>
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

      <View style={{ marginTop: spacing.md }}>
        <View
          style={{
            height: 198,
            borderRadius: radii.xl,
            backgroundColor: palette.surfaceCard,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {imageSource ? (
            <Image source={imageSource} style={{ width: '100%', height: '100%', position: 'absolute' }} resizeMode="cover" />
          ) : null}
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: 'rgba(2,16,36,0.72)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="play" size={30} color={palette.highlight} />
          </View>
        </View>
      </View>

      <View style={{ marginTop: spacing.lg, gap: 4 }}>
        <Text style={[typography.h2, { color: palette.textPrimary }]}>{video.title}</Text>
        <Text style={[typography.caption, { color: palette.textSecondary }]}>
          {durationLabel} min · {video.category}
        </Text>
      </View>

      <Pressable
        onPress={toggleFavorite}
        style={{
          marginTop: spacing.lg,
          height: 52,
          borderRadius: radii.md,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.xs,
        }}
      >
        <Ionicons name={isFavorite ? 'star' : 'star-outline'} size={18} color={palette.highlight} />
        <Text style={[typography.bodyStrong, { color: palette.highlight }]}>
          {isFavorite ? 'Guardado' : 'Guardar'}
        </Text>
      </Pressable>
    </ScreenContainer>
  );
}
