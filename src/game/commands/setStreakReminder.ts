import { saveStreakReminder } from '@/data/repositories/streakRepository';
import { parseReminderTime } from '@/domain/services/streakService';
import type { StreakReminder } from '@/domain/types';
import { syncStreakReminders } from '@/game/streak/streakWriter';
import { useStreakStore } from '@/stores/streakStore';

/** Saves the reminder switch and time (`HH:MM`, local), then re-plans push reminders. */
export async function setStreakReminder(reminder: StreakReminder): Promise<void> {
  parseReminderTime(reminder.time);
  await saveStreakReminder(reminder);
  useStreakStore.getState().setReminder(reminder);
  await syncStreakReminders();
}
