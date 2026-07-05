import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { NotificationPrefs } from '@/data/repositories/interfaces';

const REMINDER_IDENTIFIER = 'urbania_fit_workout_reminder';
const CHANNEL_ID = 'workout-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Recordatorios de entrenamiento',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/** Aplica (o cancela) el recordatorio diario local según las preferencias guardadas. Pide permisos si hace falta. */
export async function syncWorkoutReminder(prefs: NotificationPrefs): Promise<boolean> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_IDENTIFIER).catch(() => undefined);

  if (!prefs.reminderEnabled) return true;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;

  await ensureAndroidChannel();

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_IDENTIFIER,
    content: {
      title: 'Hora de entrenar',
      body: 'Su rutina de hoy le está esperando.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: prefs.reminderHour,
      minute: prefs.reminderMinute,
    },
  });
  return true;
}
