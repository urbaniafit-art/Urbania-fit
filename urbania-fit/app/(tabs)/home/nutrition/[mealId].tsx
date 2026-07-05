import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';

import { Card, Pill, ScreenContainer } from '@/components/ui';
import { getImageSource } from '@/assets/imageMap';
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
      {imageSource ? (
        <Image
          source={imageSource}
          style={{ width: '100%', height: 220, borderRadius: radii.lg, marginTop: spacing.lg }}
          resizeMode="cover"
        />
      ) : null}

      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{meal.title}</Text>
      <Pill label={`${meal.kcal} ${strings.nutrition.kcal}`} tone="highlight" style={{ marginTop: spacing.sm }} />

      <Card style={{ marginTop: spacing.xl }}>
        <Text style={[typography.body, { color: palette.textPrimary }]}>{meal.description}</Text>
      </Card>
    </ScreenContainer>
  );
}
