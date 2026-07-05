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

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.videos.title}
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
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
                style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, overflow: 'hidden' }}
              >
                <View>
                  {imageSource ? (
                    <Image source={imageSource} style={{ width: '100%', height: 186 }} resizeMode="cover" />
                  ) : (
                    <View style={{ width: '100%', height: 186, backgroundColor: palette.surface }} />
                  )}
                  <View
                    style={{
                      position: 'absolute',
                      inset: 0,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 28,
                        backgroundColor: 'rgba(2,16,36,0.7)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="play" size={26} color={palette.highlight} />
                    </View>
                  </View>
                  <View
                    style={{
                      position: 'absolute',
                      right: 10,
                      bottom: 10,
                      backgroundColor: 'rgba(2,16,36,0.8)',
                      borderRadius: 8,
                      paddingVertical: 3,
                      paddingHorizontal: 8,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>
                      {formatDuration(video.durationSeconds)}
                    </Text>
                  </View>
                </View>
                <View style={{ padding: spacing.md }}>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{video.title}</Text>
                </View>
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
