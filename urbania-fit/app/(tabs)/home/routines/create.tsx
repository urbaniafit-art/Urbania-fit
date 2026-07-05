import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Button, Card, ScreenContainer, TextField } from '@/components/ui';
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
  const { palette, spacing, typography } = useTheme();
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
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.routines.createTitle}
      </Text>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        <TextField
          label={strings.routines.createName}
          placeholder={strings.routines.createNamePlaceholder}
          value={name}
          onChangeText={setName}
        />

        {items.map((item, index) => (
          <Card key={`${item.exerciseId}-${index}`}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[typography.bodyStrong, { color: palette.textPrimary, flex: 1 }]}>{item.name}</Text>
              <Pressable onPress={() => removeItem(index)}>
                <Ionicons name="trash" color={palette.danger} size={18} />
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <TextField
                  label={strings.routines.sets}
                  value={item.sets}
                  onChangeText={(v) => updateItem(index, { sets: v })}
                  keyboardType="number-pad"
                />
              </View>
              <View style={{ flex: 1 }}>
                <TextField
                  label={strings.routines.reps}
                  value={item.reps}
                  onChangeText={(v) => updateItem(index, { reps: v })}
                />
              </View>
            </View>
          </Card>
        ))}

        {showPicker ? (
          <Card>
            <TextField
              placeholder={strings.search.placeholder}
              value={pickerQuery}
              onChangeText={setPickerQuery}
              autoFocus
            />
            <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
              {pickerResults.map((exercise) => (
                <Pressable key={exercise.id} onPress={() => addExercise(exercise.id, exercise.name)}>
                  <Text style={[typography.body, { color: palette.textPrimary, paddingVertical: spacing.xs }]}>
                    {exercise.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>
        ) : (
          <Button label={strings.routines.addExercise} variant="secondary" onPress={() => setShowPicker(true)} />
        )}

        <Button
          label={strings.routines.save}
          onPress={save}
          loading={saving}
          disabled={!name.trim() || items.length === 0}
        />
      </View>

      <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.xxl }]}>
        {strings.routines.myRoutines}
      </Text>
      <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
        {routines && routines.length > 0 ? (
          routines.map((routine) => (
            <Card key={routine.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{routine.name}</Text>
                <Pressable onPress={() => confirmRemove(routine.id)}>
                  <Ionicons name="trash" color={palette.danger} size={18} />
                </Pressable>
              </View>
              <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                {routine.items.length} ejercicios
              </Text>
            </Card>
          ))
        ) : (
          <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.routines.noRoutines}</Text>
        )}
      </View>
    </ScreenContainer>
  );
}
