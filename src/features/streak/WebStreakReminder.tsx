import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { localDateKey } from '@/domain/services/recurrence';
import { parseReminderTime } from '@/domain/services/streakService';
import { showWebStreakNotification } from '@/game/streak/webStreakNotifications';
import { usePlayerStore } from '@/stores/playerStore';
import { selectStreakView, useStreakStore } from '@/stores/streakStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

export function WebStreakReminder() {
  const { t } = useTranslation();
  const router = useRouter();
  const styles = stylesByTheme[useGameTheme().id];
  const state = useStreakStore((store) => store.state);
  const recoveries = useStreakStore((store) => store.recoveries);
  const reminder = useStreakStore((store) => store.reminder);
  const gold = usePlayerStore((store) => store.player?.gold ?? 0);
  const delivered = useRef('');
  const [notice, setNotice] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    if (!state || !reminder.enabled) {
      setNotice(null);
      return;
    }

    const check = () => {
      const now = new Date();
      const day = localDateKey(now);
      const view = selectStreakView(useStreakStore.getState(), gold, now);
      if (!view || view.countedToday) {
        setNotice(null);
        return;
      }

      const { hours, minutes } = parseReminderTime(reminder.time);
      if (now.getHours() * 60 + now.getMinutes() < hours * 60 + minutes) {
        setNotice(null);
        return;
      }

      const receipt = `${state.playerId}:${day}`;
      if (delivered.current === receipt) return;
      const key = `lifequest-streak-reminded:${state.playerId}`;
      try {
        if (localStorage.getItem(key) === day) return;
        localStorage.setItem(key, day);
      } catch {
        // The in-memory receipt still prevents repeats if storage is unavailable.
      }
      delivered.current = receipt;
      const kind = view.status === 'recoverable' ? 'recover' : view.currentStreak > 0 ? 'today' : 'upcoming';
      const count = kind === 'recover' ? (view.recovery?.lostStreak ?? 0) : view.currentStreak;
      const title = t(`streakCore.reminders.${kind}.title`);
      const body = t(`streakCore.reminders.${kind}.body`, { count });
      setNotice({ title, body });
      if (document.visibilityState === 'hidden') {
        void showWebStreakNotification(title, body).catch(() => {
          // The in-app banner is still available when the player returns.
        });
      }
    };

    check();
    const timer = window.setInterval(check, 15_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [state, recoveries, reminder, gold, t]);

  if (!notice) return null;
  return (
    <View accessibilityLiveRegion="polite" style={styles.notice}>
      <AppText variant="heading">{notice.title}</AppText>
      <AppText variant="caption">{notice.body}</AppText>
      <View style={styles.actions}>
        <Button label={t('streak.title')} onPress={() => {
          setNotice(null);
          router.push('/streak');
        }} />
        <Button label={t('streakCore.reminders.dismiss')} tone="secondary" onPress={() => setNotice(null)} />
      </View>
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  notice: { padding: spacing.md, gap: spacing.sm, borderBottomWidth: 1, borderColor: colors.gold, backgroundColor: colors.surface },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
