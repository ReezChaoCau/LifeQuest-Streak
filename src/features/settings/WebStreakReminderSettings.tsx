import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { InlineFeedback } from '@/components/ui/InlineFeedback';
import { Panel } from '@/components/ui/Panel';
import { TextField } from '@/components/ui/TextField';
import { DomainError } from '@/domain/errors';
import type { StreakReminder } from '@/domain/types';
import { setStreakReminder } from '@/game/commands/setStreakReminder';
import { requestWebStreakNotifications, webStreakNotificationsSupported } from '@/game/streak/webStreakNotifications';
import { useStreakStore } from '@/stores/streakStore';

export function WebStreakReminderSettings() {
  const state = useStreakStore((store) => store.state);
  const reminder = useStreakStore((store) => store.reminder);
  return state ? <ReminderForm key={state.playerId} reminder={reminder} /> : null;
}

function ReminderForm({ reminder }: { reminder: StreakReminder }) {
  const { t } = useTranslation();
  const [time, setTime] = useState(reminder.time);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<'saved' | 'invalidTime' | 'saveError' | null>(null);
  const [permission, setPermission] = useState(() =>
    webStreakNotificationsSupported() ? Notification.permission : 'unavailable');
  const [requesting, setRequesting] = useState(false);

  async function save(next: StreakReminder) {
    setBusy(true);
    setFeedback(null);
    try {
      await setStreakReminder(next);
      setFeedback('saved');
    } catch (error) {
      setFeedback(error instanceof DomainError && error.message === 'invalid_reminder_time' ? 'invalidTime' : 'saveError');
    } finally {
      setBusy(false);
    }
  }

  async function requestPermission() {
    setRequesting(true);
    try {
      setPermission(await requestWebStreakNotifications());
    } catch {
      setPermission('unavailable');
    } finally {
      setRequesting(false);
    }
  }

  return (
    <Panel>
      <AppText variant="heading">{t('streakCore.reminders.channel')}</AppText>
      <AppText variant="caption">{t('streakCore.reminders.webHelp')}</AppText>
      <Button
        disabled={busy}
        tone="secondary"
        label={t(reminder.enabled ? 'streakCore.reminders.turnOff' : 'streakCore.reminders.turnOn')}
        onPress={() => void save({ ...reminder, enabled: !reminder.enabled })}
      />
      {reminder.enabled ? (
        <>
          <TextField label={t('streakCore.reminders.timeLabel')} value={time} onChangeText={setTime} placeholder="20:00" />
          <Button disabled={busy || time.trim() === reminder.time} label={t('streakCore.reminders.saveTime')}
            onPress={() => void save({ ...reminder, time: time.trim() })} />
          {permission === 'default' ? (
            <Button disabled={requesting} tone="secondary" label={t('streakCore.reminders.allowBrowser')}
              onPress={() => void requestPermission()} />
          ) : (
            <AppText variant="caption">{t(`streakCore.reminders.permission.${permission}`)}</AppText>
          )}
        </>
      ) : null}
      <InlineFeedback message={feedback ? t(`streakCore.reminders.${feedback}`) : null}
        tone={feedback === 'saved' ? 'success' : 'danger'} />
    </Panel>
  );
}
