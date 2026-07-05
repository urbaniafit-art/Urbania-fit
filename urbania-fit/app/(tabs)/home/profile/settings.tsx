import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import { authService } from '@/auth';
import { Button, Card, ScreenContainer, TextField } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { syncWorkoutReminder } from '@/features/notifications/reminders';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

export default function SettingsScreen() {
  const { palette, spacing, typography } = useTheme();
  const userId = useAuthStore((s) => s.userId)!;
  const queryClient = useQueryClient();

  const { data: prefs } = useQuery({
    queryKey: ['reminder-prefs', userId],
    queryFn: () => getRepos().notifications.getReminderPrefs(userId),
  });

  const [permissionError, setPermissionError] = useState(false);

  // Cuentas creadas solo con Google no tienen contraseña que cambiar.
  const { data: hasPasswordProvider } = useQuery({
    queryKey: ['has-password-provider', userId],
    queryFn: () => authService.hasPasswordProvider(),
  });

  async function toggleReminder(enabled: boolean) {
    const hour = prefs?.reminderHour ?? 18;
    const minute = prefs?.reminderMinute ?? 0;
    const newPrefs = { reminderEnabled: enabled, reminderHour: hour, reminderMinute: minute };
    const granted = await syncWorkoutReminder(newPrefs);
    setPermissionError(!granted);
    if (granted || !enabled) {
      await getRepos().notifications.setReminderPrefs(userId, enabled ? newPrefs : { ...newPrefs, reminderEnabled: false });
      queryClient.invalidateQueries({ queryKey: ['reminder-prefs', userId] });
    }
  }

  async function changeHour(delta: number) {
    if (!prefs) return;
    const hour = (prefs.reminderHour + delta + 24) % 24;
    const newPrefs = { ...prefs, reminderHour: hour };
    await getRepos().notifications.setReminderPrefs(userId, newPrefs);
    if (prefs.reminderEnabled) await syncWorkoutReminder(newPrefs);
    queryClient.invalidateQueries({ queryKey: ['reminder-prefs', userId] });
  }

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  async function changePassword() {
    setPasswordError(null);
    setPasswordSuccess(false);
    if (newPassword.length < 6) {
      setPasswordError(strings.auth.passwordTooShort);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(strings.auth.passwordsDontMatch);
      return;
    }
    setChangingPassword(true);
    try {
      await authService.changePassword(userId, { oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess(true);
    } catch (e) {
      setPasswordError((e as Error).message);
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{strings.settings.title}</Text>

      <Card style={{ marginTop: spacing.xl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[typography.bodyStrong, { color: palette.textPrimary, flex: 1 }]}>
            {strings.settings.remindersTitle}
          </Text>
          <Switch
            value={prefs?.reminderEnabled ?? false}
            onValueChange={toggleReminder}
            trackColor={{ true: palette.primary }}
          />
        </View>
        <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
          {strings.settings.remindersBody}
        </Text>

        {prefs?.reminderEnabled ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md }}>
            <Text style={[typography.label, { color: palette.textSecondary }]}>{strings.settings.reminderTime}</Text>
            <Pressable onPress={() => changeHour(-1)}>
              <Ionicons name="remove-circle-outline" color={palette.textPrimary} size={24} />
            </Pressable>
            <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>
              {pad(prefs.reminderHour)}:{pad(prefs.reminderMinute)}
            </Text>
            <Pressable onPress={() => changeHour(1)}>
              <Ionicons name="add-circle-outline" color={palette.textPrimary} size={24} />
            </Pressable>
          </View>
        ) : null}

        {permissionError ? (
          <Text style={[typography.caption, { color: palette.danger, marginTop: spacing.sm }]}>
            {strings.settings.permissionDenied}
          </Text>
        ) : null}
      </Card>

      {hasPasswordProvider ? (
      <Card style={{ marginTop: spacing.lg }}>
        <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{strings.settings.changePasswordTitle}</Text>
        <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
          <TextField
            label={strings.settings.oldPassword}
            value={oldPassword}
            onChangeText={setOldPassword}
            secureTextEntry
          />
          <TextField
            label={strings.settings.newPassword}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          <TextField
            label={strings.settings.confirmNewPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
          {passwordError ? (
            <Text style={[typography.caption, { color: palette.danger }]}>{passwordError}</Text>
          ) : null}
          {passwordSuccess ? (
            <Text style={[typography.caption, { color: palette.success }]}>{strings.settings.changePasswordSuccess}</Text>
          ) : null}
          <Button label={strings.settings.changePasswordAction} onPress={changePassword} loading={changingPassword} />
        </View>
      </Card>
      ) : null}
    </ScreenContainer>
  );
}
