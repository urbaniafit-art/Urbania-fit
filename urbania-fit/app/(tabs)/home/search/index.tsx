import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

type Tab = 'all' | 'workout' | 'nutrition';

function SearchTab({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { palette, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        height: 40,
        justifyContent: 'center',
        paddingHorizontal: 18,
        borderRadius: radii.pill,
        backgroundColor: selected ? palette.primary : palette.surface,
        borderWidth: selected ? 0 : 1,
        borderColor: palette.border,
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: selected ? '700' : '600', color: selected ? palette.onPrimary : palette.textSecondary }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function SearchScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.search.title}
        </Text>
      </View>

      <View
        style={{
          marginTop: spacing.md,
          height: 56,
          borderRadius: radii.xl,
          backgroundColor: palette.surface,
          borderWidth: 1.5,
          borderColor: query ? palette.primary : palette.border,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
        }}
      >
        <Ionicons name="search-outline" size={20} color={palette.accent} />
        <TextInput
          placeholder={strings.search.placeholder}
          placeholderTextColor={palette.textMuted}
          value={query}
          onChangeText={setQuery}
          autoFocus
          style={{ flex: 1, fontSize: 17, color: palette.textPrimary }}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color={palette.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
        <SearchTab label={strings.search.all} selected={tab === 'all'} onPress={() => setTab('all')} />
        <SearchTab label={strings.search.workouts} selected={tab === 'workout'} onPress={() => setTab('workout')} />
        <SearchTab label={strings.search.nutritionTab} selected={tab === 'nutrition'} onPress={() => setTab('nutrition')} />
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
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
                  style={{
                    backgroundColor: palette.surfaceCard,
                    borderRadius: radii.lg,
                    padding: spacing.md,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{exercise.name}</Text>
                    <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
                      Ejercicio
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={palette.textMuted} />
                </Pressable>
              ))}
            {showNutrition &&
              mealResults.map((meal) => (
                <Pressable
                  key={meal.id}
                  onPress={() => router.push({ pathname: '/(tabs)/home/nutrition/[mealId]', params: { mealId: meal.id } })}
                  style={{
                    backgroundColor: palette.surfaceCard,
                    borderRadius: radii.lg,
                    padding: spacing.md,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{meal.title}</Text>
                    <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
                      {strings.search.nutritionTab}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={palette.textMuted} />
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
