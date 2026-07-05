import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { SelectableCard } from '@/components/setup/SelectableCard';
import { Button, ScreenContainer, TextField } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

const GOALS = [
  { id: 'perder_peso', label: strings.setup.goalLoseWeight },
  { id: 'ganar_musculo', label: strings.setup.goalGainMuscle },
  { id: 'mantenerse', label: strings.setup.goalMaintain },
  { id: 'resistencia', label: strings.setup.goalEndurance },
];

const ACTIVITY_LEVELS = [
  { id: 'sedentario', label: strings.setup.activitySedentary },
  { id: 'ligero', label: strings.setup.activityLight },
  { id: 'moderado', label: strings.setup.activityModerate },
  { id: 'alto', label: strings.setup.activityHigh },
];

export default function EditProfileScreen() {
  const { palette, spacing, typography } = useTheme();
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);

  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getRepos().user.getUserById(userId),
  });

  const [name, setName] = useState(user?.name ?? '');
  const [age, setAge] = useState(profile?.age?.toString() ?? '');
  const [weight, setWeight] = useState(profile?.weightKg?.toString() ?? '');
  const [height, setHeight] = useState(profile?.heightCm?.toString() ?? '');
  const [goal, setGoal] = useState(profile?.goal ?? null);
  const [activityLevel, setActivityLevel] = useState(profile?.activityLevel ?? null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setSaved(false);
    try {
      if (name.trim() && name.trim() !== user?.name) {
        await getRepos().user.updateName(userId, name.trim());
        queryClient.invalidateQueries({ queryKey: ['user', userId] });
      }
      await update(userId, {
        age: age ? parseInt(age, 10) : null,
        weightKg: weight ? parseFloat(weight) : null,
        heightCm: height ? parseFloat(height) : null,
        goal,
        activityLevel,
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.profile.editTitle}
      </Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <TextField label={strings.profile.name} value={name} onChangeText={setName} />

        <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.md }]}>
          {strings.profile.physicalDataTitle}
        </Text>
        <TextField label={strings.setup.ageTitle} value={age} onChangeText={setAge} keyboardType="number-pad" />
        <TextField
          label={`${strings.setup.weightTitle} (${strings.setup.weightUnit})`}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
        />
        <TextField
          label={`${strings.setup.heightTitle} (${strings.setup.heightUnit})`}
          value={height}
          onChangeText={setHeight}
          keyboardType="decimal-pad"
        />

        <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.md }]}>
          {strings.profile.goalTitle}
        </Text>
        <View style={{ gap: spacing.sm }}>
          {GOALS.map((g) => (
            <SelectableCard key={g.id} label={g.label} selected={goal === g.id} onPress={() => setGoal(g.id)} />
          ))}
        </View>

        <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.md }]}>
          {strings.profile.activityTitle}
        </Text>
        <View style={{ gap: spacing.sm }}>
          {ACTIVITY_LEVELS.map((a) => (
            <SelectableCard
              key={a.id}
              label={a.label}
              selected={activityLevel === a.id}
              onPress={() => setActivityLevel(a.id)}
            />
          ))}
        </View>

        {saved ? (
          <Text style={[typography.caption, { color: palette.success }]}>{strings.profile.saved}</Text>
        ) : null}

        <Button label={strings.profile.save} onPress={save} loading={saving} />
      </View>
    </ScreenContainer>
  );
}
