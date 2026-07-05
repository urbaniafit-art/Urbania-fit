import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { ToggleChip } from '@/components/setup/ToggleChip';
import { getImageSource } from '@/assets/imageMap';
import { getRepos } from '@/data/repositories';
import type { Meal } from '@/data/repositories/interfaces';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

const MEAL_TYPES: Array<{ id: Meal['mealType']; label: string }> = [
  { id: 'breakfast', label: strings.nutrition.breakfast },
  { id: 'lunch', label: strings.nutrition.lunch },
  { id: 'dinner', label: strings.nutrition.dinner },
];

export default function NutritionScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const [mealType, setMealType] = useState<Meal['mealType']>('breakfast');

  const { data: meals, isLoading, error, refetch } = useQuery({
    queryKey: ['meals', mealType],
    queryFn: () => getRepos().content.listMeals(mealType),
  });

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.nutrition.title}
      </Text>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
        {MEAL_TYPES.map((mt) => (
          <ToggleChip key={mt.id} label={mt.label} selected={mealType === mt.id} onPress={() => setMealType(mt.id)} />
        ))}
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {isLoading ? (
          <ActivityIndicator color={palette.primary} />
        ) : error ? (
          <ErrorState onRetry={refetch} />
        ) : meals && meals.length > 0 ? (
          meals.map((meal) => {
            const imageSource = getImageSource('meal', meal.id);
            return (
              <Pressable
                key={meal.id}
                onPress={() =>
                  router.push({ pathname: '/(tabs)/home/nutrition/[mealId]', params: { mealId: meal.id } })
                }
              >
                <Card>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                    {imageSource ? (
                      <Image
                        source={imageSource}
                        style={{ width: 56, height: 56, borderRadius: radii.md }}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{meal.title}</Text>
                      <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                        {meal.kcal} {strings.nutrition.kcal}
                      </Text>
                    </View>
                  </View>
                </Card>
              </Pressable>
            );
          })
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.nutrition.empty}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
