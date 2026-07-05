import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { getImageSource } from '@/assets/imageMap';
import { BackButton, ErrorState, ScreenContainer } from '@/components/ui';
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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.nutrition.title}
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          marginTop: spacing.md,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          borderRadius: radii.md,
          padding: 4,
        }}
      >
        {MEAL_TYPES.map((mt) => {
          const selected = mealType === mt.id;
          return (
            <Pressable
              key={mt.id}
              onPress={() => setMealType(mt.id)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: radii.md - 2,
                backgroundColor: selected ? palette.primary : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: selected ? '700' : '600', color: selected ? palette.onPrimary : palette.textSecondary }}>
                {mt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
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
                style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, overflow: 'hidden' }}
              >
                {imageSource ? (
                  <Image source={imageSource} style={{ width: '100%', height: 150 }} resizeMode="cover" />
                ) : null}
                <View style={{ padding: spacing.md }}>
                  <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{meal.title}</Text>
                  <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
                    {meal.kcal} {strings.nutrition.kcal}
                  </Text>
                </View>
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
