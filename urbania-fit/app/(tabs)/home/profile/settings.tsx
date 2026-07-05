import { Ionicons } from '@expo/vector-icons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import { authService } from '@/auth';
import { BackButton, Button, ScreenContainer, TextField } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { syncWorkoutReminder } from '@/features/notifications/reminders';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

export default function SettingsScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.settings.title}
        </Text>
      </View>

      <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, marginTop: spacing.lg, gap: spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.h3, { color: palette.textPrimary, fontSize: 17 }]}>
              {strings.settings.remindersTitle}
            </Text>
            <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
              {strings.settings.remindersBody}
            </Text>
          </View>
          <Switch
            value={prefs?.reminderEnabled ?? false}
            onValueChange={toggleReminder}
            trackColor={{ true: palette.primary, false: palette.surface }}
            thumbColor="#FFFFFF"
          />
        </View>

        {prefs?.reminderEnabled ? (
          <>
            <View style={{ height: 0.5, backgroundColor: palette.border }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
              <Pressable
                onPress={() => changeHour(-1)}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: palette.surface,
                  borderWidth: 1,
                  borderColor: palette.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="remove" size={22} color={palette.highlight} />
                <Text style={{ fontSize: 10, color: palette.textSecondary, fontWeight: '700' }}>MENOS</Text>
              </Pressable>
              <Text style={{ fontSize: 44, fontWeight: '800', color: palette.textPrimary }}>
                {pad(prefs.reminderHour)}:{pad(prefs.reminderMinute)}
              </Text>
              <Pressable
                onPress={() => changeHour(1)}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: palette.surface,
                  borderWidth: 1,
                  borderColor: palette.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="add" size={22} color={palette.highlight} />
                <Text style={{ fontSize: 10, color: palette.textSecondary, fontWeight: '700' }}>MÁS</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {permissionError ? (
          <Text style={[typography.caption, { color: palette.danger }]}>{strings.settings.permissionDenied}</Text>
        ) : null}
      </View>

      {hasPasswordProvider ? (
        <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg, marginTop: spacing.lg, gap: spacing.sm }}>
          <Text style={[typography.h3, { color: palette.textPrimary, fontSize: 17 }]}>
            {strings.settings.changePasswordTitle}
          </Text>
          <TextField label={strings.settings.oldPassword} value={oldPassword} onChangeText={setOldPassword} secureTextEntry />
          <TextField label={strings.settings.newPassword} value={newPassword} onChangeText={setNewPassword} secureTextEntry />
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
      ) : null}
    </ScreenContainer>
  );
}
