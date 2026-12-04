import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, Button, InlineFeedback, Panel, SectionHeader } from '@/components/ui';
import { DomainError } from '@/domain/errors';
import type { StreakRecoveryOffer } from '@/domain/services/streakService';
import { cancelStreakRecovery, completeFitnessRecovery, startStreakRecovery } from '@/game/commands/recoverStreak';
import { useStreakStore } from '@/stores/streakStore';

export function StreakRecoveryPanel({ offer }: { offer: StreakRecoveryOffer | null }) {
  const { t } = useTranslation();
  const pending = useStreakStore((state) => state.recoveries.find((entry) =>
    entry.missedOn === offer?.missedOn && entry.status === 'pending' && entry.method === 'fitness',
  ));
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; failed: boolean } | null>(null);
  const [ad, setAd] = useState<'idle' | 'playing' | 'finished'>('idle');

  useEffect(() => {
    if (ad !== 'playing') return;
    const timer = setTimeout(() => setAd('finished'), 3000);
    return () => clearTimeout(timer);
  }, [ad]);

  const run = async (action: () => Promise<unknown>, restored = false) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await action();
      if (restored) {
        setAd('idle');
        setFeedback({ message: t('streakCore.restored'), failed: false });
      }
    } catch (error: unknown) {
      const key = error instanceof DomainError ? `streakCore.refusals.${error.message}` : 'streakCore.recoveryFailed';
      setFeedback({ message: t(key, { defaultValue: t('streakCore.recoveryFailed') }), failed: true });
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  return (
    <Panel>
      <SectionHeader title={t('streak.recoveryTitle')} />
      <InlineFeedback message={feedback?.message ?? null} tone={feedback?.failed ? 'danger' : undefined} />
      {offer ? (
        <>
          <AppText>{t('streakCore.status.recoverable', { count: offer.lostStreak, date: offer.expiresOn })}</AppText>
          {pending?.challengeId ? (
            <>
              <AppText variant="heading">{t(`streakCore.challenges.${pending.challengeId}.title`)}</AppText>
              <AppText variant="caption">{t(`streakCore.challenges.${pending.challengeId}.description`)}</AppText>
              <Button label={t('streakCore.confirmChallenge')} disabled={busy || !offer.methods.fitness.available}
                onPress={() => void run(() => completeFitnessRecovery(pending.id), true)} />
              <Button label={t('streakCore.cancelChallenge')} tone="secondary" disabled={busy}
                onPress={() => void run(() => cancelStreakRecovery(pending.id))} />
            </>
          ) : (
            <Button label={t('streakCore.methods.fitness')} disabled={busy || !offer.methods.fitness.available}
              onPress={() => void run(() => startStreakRecovery('fitness'))} />
          )}
          <Button label={t(ad === 'playing' ? 'streakCore.adPlaying' : ad === 'finished' ? 'streak.recoverCta' : 'streakCore.demoAd')}
            tone="secondary" disabled={busy || ad === 'playing' || !offer.methods.ad.available}
            onPress={() => ad === 'finished' ? void run(() => startStreakRecovery('ad'), true) : setAd('playing')} />
          <Button label={t('streakCore.methods.shield_gold', { cost: offer.shieldGoldCost })}
            tone="secondary" disabled={busy || !offer.methods.shield_gold.available}
            onPress={() => void run(() => startStreakRecovery('shield_gold'), true)} />
          <Button label={t('streakCore.demoShield')} tone="secondary" disabled={busy || !offer.methods.shield_purchase.available}
            onPress={() => void run(() => startStreakRecovery('shield_purchase'), true)} />
          {offer.methods.ad.refusal ? (
            <AppText variant="caption">{t(`streakCore.refusals.${offer.methods.ad.refusal}`)}</AppText>
          ) : null}
        </>
      ) : (
        <AppText variant="caption">{t('streak.recoveryOnlyBroken')}</AppText>
      )}
    </Panel>
  );
}
