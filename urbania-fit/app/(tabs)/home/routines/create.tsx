import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { BackButton, Button, ScreenContainer, TextField } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { useCatalog } from '@/hooks/useCatalog';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

interface DraftItem {
  exerciseId: string;
  name: string;
  sets: string;
  reps: string;
}

export default function CreateRoutineScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();
  const { catalog } = useCatalog();

  const { data: routines } = useQuery({
    queryKey: ['custom-routines', userId],
    queryFn: () => getRepos().customRoutines.list(userId),
  });

  const [name, setName] = useState('');
  const [items, setItems] = useState<DraftItem[]>([]);
  const [pickerQuery, setPickerQuery] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const normalized = pickerQuery.trim().toLowerCase();
  const pickerResults =
    catalog && normalized ? catalog.exercises.filter((e) => e.name.toLowerCase().includes(normalized)).slice(0, 20) : [];

  function addExercise(exerciseId: string, exerciseName: string) {
    setItems((prev) => [...prev, { exerciseId, name: exerciseName, sets: '3', reps: '10' }]);
    setShowPicker(false);
    setPickerQuery('');
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function save() {
    if (!name.trim() || items.length === 0) return;
    setSaving(true);
    try {
      await getRepos().customRoutines.create(
        userId,
        name.trim(),
        items.map((it) => ({ exerciseId: it.exerciseId, sets: parseInt(it.sets, 10) || 0, reps: it.reps }))
      );
      setName('');
      setItems([]);
      queryClient.invalidateQueries({ queryKey: ['custom-routines', userId] });
    } finally {
      setSaving(false);
    }
  }

  function confirmRemove(routineId: string) {
    Alert.alert(strings.routines.removeConfirm, undefined, [
      { text: strings.common.cancel, style: 'cancel' },
      {
        text: strings.common.done,
        style: 'destructive',
        onPress: async () => {
          await getRepos().customRoutines.remove(routineId);
          queryClient.invalidateQueries({ queryKey: ['custom-routines', userId] });
        },
      },
    ]);
  }

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.routines.createTitle}
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        <TextField
          label={strings.routines.createName}
          placeholder={strings.routines.createNamePlaceholder}
          value={name}
          onChangeText={setName}
        />

        {showPicker ? (
          <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.md, gap: spacing.sm }}>
            <TextField placeholder={strings.search.placeholder} value={pickerQuery} onChangeText={setPickerQuery} autoFocus />
            <View style={{ gap: spacing.xs }}>
              {pickerResults.map((exercise) => (
                <Pressable key={exercise.id} onPress={() => addExercise(exercise.id, exercise.name)}>
                  <Text style={[typography.body, { color: palette.textPrimary, paddingVertical: spacing.xs }]}>
                    {exercise.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <Pressable
            onPress={() => setShowPicker(true)}
            style={{
              height: 52,
              borderRadius: radii.md,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: spacing.md,
              gap: spacing.sm,
            }}
          >
            <Ionicons name="search-outline" size={18} color={palette.accent} />
            <Text style={{ fontSize: 16, color: palette.textMuted }}>{strings.routines.addExercise}</Text>
          </Pressable>
        )}

        {items.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <Text style={[typography.label, { color: palette.textSecondary }]}>Elegidos ({items.length})</Text>
            {items.map((item, index) => (
              <View
                key={`${item.exerciseId}-${index}`}
                style={{
                  backgroundColor: palette.surfaceCard,
                  borderRadius: radii.lg,
                  padding: spacing.md,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                }}
              >
                <Text style={[typography.bodyStrong, { color: palette.textPrimary, flex: 1 }]}>{item.name}</Text>
                <TextField
                  value={item.sets}
                  onChangeText={(v) => updateItem(index, { sets: v })}
                  keyboardType="number-pad"
                  style={{ width: 44, minHeight: 36, paddingHorizontal: 8, textAlign: 'center' }}
                />
                <Text style={{ color: palette.textSecondary }}>×</Text>
                <TextField
                  value={item.reps}
                  onChangeText={(v) => updateItem(index, { reps: v })}
                  style={{ width: 44, minHeight: 36, paddingHorizontal: 8, textAlign: 'center' }}
                />
                <Pressable
                  onPress={() => removeItem(index)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: palette.surface,
                    borderWidth: 1,
                    borderColor: palette.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color={palette.danger} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        <Button
          label={strings.routines.save}
          onPress={save}
          loading={saving}
          disabled={!name.trim() || items.length === 0}
        />
      </View>

      <Text style={[typography.h3, { color: palette.textPrimary, marginTop: spacing.xxl, marginBottom: spacing.sm }]}>
        {strings.routines.myRoutines}
      </Text>
      <View style={{ gap: spacing.sm }}>
        {routines && routines.length > 0 ? (
          routines.map((routine) => (
            <View
              key={routine.id}
              style={{
                backgroundColor: palette.surfaceCard,
                borderRadius: radii.lg,
                padding: spacing.md,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{routine.name}</Text>
                <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
                  {routine.items.length} ejercicios
                </Text>
              </View>
              <Pressable onPress={() => confirmRemove(routine.id)}>
                <Ionicons name="trash-outline" color={palette.danger} size={18} />
              </Pressable>
            </View>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.routines.noRoutines}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
