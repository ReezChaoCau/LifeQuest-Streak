import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { STREAK_REMINDER_DAYS_AHEAD } from '@/domain/rules';
import { planStreakReminders, type StreakView } from '@/domain/services/streakService';
import type { StreakReminder } from '@/domain/types';
import { i18n } from '@/i18n';

const CHANNEL_ID = 'streak-reminders';
const IDENTIFIER_PREFIX = 'streak-reminder-';

let handlerInstalled = false;

function pushSupported(): boolean {
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

function installHandler(): void {
  if (handlerInstalled) {
    return;
  }
  handlerInstalled = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Asks once. Returns false when the player refused or the platform has no push. */
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (!current.canAskAgain) {
    return false;
  }
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

async function cancelStreakReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((request) => request.identifier.startsWith(IDENTIFIER_PREFIX))
      .map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier)),
  );
}

/**
 * Replaces the scheduled streak reminders with a fresh plan. Called after load,
 * after each streak change, and after the reminder setting changes. Web and
 * refused permissions schedule nothing; the in-app warning still shows.
 */
export async function refreshStreakReminders(view: StreakView | null, reminder: StreakReminder): Promise<void> {
  if (!pushSupported()) {
    return;
  }
  try {
    installHandler();
    await cancelStreakReminders();
    if (!view || !reminder.enabled || !(await ensurePermission())) {
      return;
    }
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: i18n.t('streakCore.reminders.channel'),
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const now = new Date();
    const planned = planStreakReminders({ view, now, reminder, daysAhead: STREAK_REMINDER_DAYS_AHEAD });
    for (const [index, entry] of planned.entries()) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${IDENTIFIER_PREFIX}${index}`,
        content: {
          title: i18n.t(`streakCore.reminders.${entry.kind}.title`),
          body: i18n.t(`streakCore.reminders.${entry.kind}.body`, { count: entry.streak }),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: entry.at,
          channelId: CHANNEL_ID,
        },
      });
    }
  } catch (error: unknown) {
    // A reminder must never block the game. The in-app warning still works.
    console.warn('Streak reminders could not be scheduled.', error);
  }
}
