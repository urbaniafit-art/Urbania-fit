import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
import { getImageSource } from '@/assets/imageMap';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

export default function ExerciseDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const { catalog, index, isLoading } = useCatalog();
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
  const muscleGroup = catalog?.muscleGroups.find((m) => m.id === exercise.primaryMuscleGroupId);
  const movementPattern = catalog?.movementPatterns.find((m) => m.id === exercise.movementPatternId);
  const equipment = index?.equipmentById.get(exercise.equipmentTypeId);
  const instructionSteps = exercise.instructions
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chips = [muscleGroup?.name, movementPattern?.name, equipment?.name].filter(Boolean) as string[];

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton onPress={() => router.back()} />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center' }]}>Ejercicio</Text>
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
        {imageSource ? (
          <Image source={imageSource} style={{ width: '100%', height: 198, borderRadius: radii.xl }} resizeMode="cover" />
        ) : (
          <View
            style={{
              width: '100%',
              height: 198,
              borderRadius: radii.xl,
              backgroundColor: palette.surfaceCard,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="image-outline" size={40} color={palette.textMuted} />
          </View>
        )}
      </View>

      <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.lg }]}>{exercise.name}</Text>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' }}>
        {chips.map((label) => (
          <View
            key={label}
            style={{
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              borderRadius: radii.pill,
              paddingVertical: 6,
              paddingHorizontal: 14,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: palette.highlight }}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, marginTop: spacing.lg, gap: spacing.md }}>
        <Text style={[typography.label, { color: palette.accent, letterSpacing: 1.5 }]}>CÓMO HACERLO</Text>
        {instructionSteps.map((stepText, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: palette.primaryDark,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '700', color: palette.highlight }}>{i + 1}</Text>
            </View>
            <Text style={[typography.body, { color: palette.textPrimary, flex: 1, lineHeight: 24 }]}>{stepText}</Text>
          </View>
        ))}
      </View>

      {exercise.commonErrors ? (
        <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, marginTop: spacing.md, gap: spacing.sm }}>
          <Text style={[typography.label, { color: palette.accent, letterSpacing: 1.5 }]}>ERRORES COMUNES</Text>
          <Text style={[typography.body, { color: palette.textPrimary, lineHeight: 24 }]}>{exercise.commonErrors}</Text>
        </View>
      ) : null}
    </ScreenContainer>
  );
}
