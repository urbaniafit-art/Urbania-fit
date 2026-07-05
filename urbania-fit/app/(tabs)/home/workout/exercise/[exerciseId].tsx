import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { Card, Pill, ScreenContainer } from '@/components/ui';
import { getImageSource } from '@/assets/imageMap';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

export default function ExerciseDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const { index, isLoading } = useCatalog();
  const exercise = index?.exercisesById.get(exerciseId ?? '');
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();

  const { data: isFavorite } = useQuery({
    queryKey: ['is-favorite', userId, 'workout', exerciseId],
    queryFn: () => getRepos().favorites.isFavorite(userId, 'workout', exerciseId!),
    enabled: !!exerciseId,
  });

  async function toggleFavorite() {
    if (!exerciseId) return;
    await getRepos().favorites.toggleFavorite(userId, 'workout', exerciseId);
    queryClient.invalidateQueries({ queryKey: ['is-favorite', userId, 'workout', exerciseId] });
    queryClient.invalidateQueries({ queryKey: ['favorites', userId, 'workout'] });
  }

  if (isLoading || !exercise) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  const imageSource = getImageSource('exercise', exercise.id);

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
        <Text style={[typography.h1, { color: palette.textPrimary, flex: 1 }]}>{exercise.name}</Text>
        <Pressable onPress={toggleFavorite}>
          <Ionicons name={isFavorite ? 'star' : 'star-outline'} color={palette.highlight} size={26} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
        <Pill label={exercise.complexity} />
        <Pill label={exercise.equipmentTypeId} />
      </View>

      <Card style={{ marginTop: spacing.xl }}>
        <Text style={[typography.label, { color: palette.textSecondary }]}>INSTRUCCIONES</Text>
        <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.sm }]}>
          {exercise.instructions}
        </Text>
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <Text style={[typography.label, { color: palette.textSecondary }]}>ERRORES COMUNES</Text>
        <Text style={[typography.body, { color: palette.textPrimary, marginTop: spacing.sm }]}>
          {exercise.commonErrors}
        </Text>
      </Card>
    </ScreenContainer>
  );
}
