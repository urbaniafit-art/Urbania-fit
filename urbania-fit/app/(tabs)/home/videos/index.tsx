import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { getImageSource } from '@/assets/imageMap';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function VideosScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();

  const { data: videos, isLoading, error, refetch } = useQuery({
    queryKey: ['videos'],
    queryFn: () => getRepos().content.listVideos(),
  });

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.videos.title}
      </Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : videos && videos.length > 0 ? (
          videos.map((video) => {
            const imageSource = getImageSource('video', video.id);
            return (
              <Pressable
                key={video.id}
                onPress={() => router.push({ pathname: '/(tabs)/home/videos/[videoId]', params: { videoId: video.id } })}
              >
                <Card>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                    <View
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: radii.md,
                        backgroundColor: palette.surface,
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {imageSource ? (
                        <Image source={imageSource} style={{ width: 56, height: 56 }} resizeMode="cover" />
                      ) : (
                        <Ionicons name="play" color={palette.highlight} size={24} />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{video.title}</Text>
                      <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                        {video.category} · {formatDuration(video.durationSeconds)}
                      </Text>
                    </View>
                  </View>
                </Card>
              </Pressable>
            );
          })
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.videos.empty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
