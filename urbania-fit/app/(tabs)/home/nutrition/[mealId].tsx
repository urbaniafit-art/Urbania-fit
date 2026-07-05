import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';

import { getImageSource } from '@/assets/imageMap';
import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function MealDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const { mealId } = useLocalSearchParams<{ mealId: string }>();

  const { data: meal, isLoading } = useQuery({
    queryKey: ['meal', mealId],
    queryFn: () => getRepos().content.getMealById(mealId!),
    enabled: !!mealId,
  });

  if (isLoading || !meal) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  const imageSource = getImageSource('meal', meal.id);

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          Receta
        </Text>
      </View>

      <View style={{ marginTop: spacing.md }}>
        {imageSource ? (
          <Image source={imageSource} style={{ width: '100%', height: 190, borderRadius: radii.xl }} resizeMode="cover" />
        ) : (
          <View
            style={{
              width: '100%',
              height: 190,
              borderRadius: radii.xl,
              backgroundColor: palette.surfaceCard,
            }}
          />
        )}
      </View>

      <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.lg }]}>{meal.title}</Text>

      <View
        style={{
          backgroundColor: palette.surfaceCard,
          borderRadius: radii.xl,
          padding: spacing.lg,
          marginTop: spacing.lg,
          gap: spacing.sm,
        }}
      >
        <Text style={[typography.label, { color: palette.accent, letterSpacing: 1.5 }]}>DETALLE</Text>
        <Text style={[typography.body, { color: palette.textPrimary, lineHeight: 24 }]}>{meal.description}</Text>
        <Text style={[typography.bodyStrong, { color: palette.highlight, marginTop: spacing.xs }]}>
          {meal.kcal} {strings.nutrition.kcal}
        </Text>
      </View>
    </ScreenContainer>
  );
}
