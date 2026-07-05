import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Card, ScreenContainer, TextField } from '@/components/ui';
import { ToggleChip } from '@/components/setup/ToggleChip';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

type Tab = 'all' | 'workout' | 'nutrition';

export default function SearchScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<Tab>('all');

  const { catalog } = useCatalog();
  const { data: meals } = useQuery({ queryKey: ['meals', 'all'], queryFn: () => getRepos().content.listMeals() });

  const normalized = query.trim().toLowerCase();

  const exerciseResults = useMemo(() => {
    if (!normalized || !catalog) return [];
    return catalog.exercises.filter((e) => e.name.toLowerCase().includes(normalized)).slice(0, 30);
  }, [normalized, catalog]);

  const mealResults = useMemo(() => {
    if (!normalized || !meals) return [];
    return meals.filter((m) => m.title.toLowerCase().includes(normalized)).slice(0, 30);
  }, [normalized, meals]);

  const showWorkouts = tab === 'all' || tab === 'workout';
  const showNutrition = tab === 'all' || tab === 'nutrition';

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{strings.search.title}</Text>

      <View style={{ marginTop: spacing.lg }}>
        <TextField
          placeholder={strings.search.placeholder}
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
        <ToggleChip label={strings.search.all} selected={tab === 'all'} onPress={() => setTab('all')} />
        <ToggleChip label={strings.search.workouts} selected={tab === 'workout'} onPress={() => setTab('workout')} />
        <ToggleChip label={strings.search.nutritionTab} selected={tab === 'nutrition'} onPress={() => setTab('nutrition')} />
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {!normalized ? (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.search.typeToSearch}</Text>
        ) : (
          <>
            {showWorkouts &&
              exerciseResults.map((exercise) => (
                <Pressable
                  key={exercise.id}
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/home/workout/exercise/[exerciseId]', params: { exerciseId: exercise.id } })
                  }
                >
                  <Card>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{exercise.name}</Text>
                    <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                      {strings.search.workouts}
                    </Text>
                  </Card>
                </Pressable>
              ))}
            {showNutrition &&
              mealResults.map((meal) => (
                <Pressable
                  key={meal.id}
                  onPress={() => router.push({ pathname: '/(tabs)/home/nutrition/[mealId]', params: { mealId: meal.id } })}
                >
                  <Card>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{meal.title}</Text>
                    <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                      {strings.search.nutritionTab}
                    </Text>
                  </Card>
                </Pressable>
              ))}
            {showWorkouts && showNutrition && exerciseResults.length === 0 && mealResults.length === 0 ? (
              <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.search.noResults}</Text>
            ) : null}
            {tab === 'workout' && exerciseResults.length === 0 ? (
              <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.search.noResults}</Text>
            ) : null}
            {tab === 'nutrition' && mealResults.length === 0 ? (
              <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.search.noResults}</Text>
            ) : null}
          </>
        )}
      </View>
    </ScreenContainer>
  );
}
