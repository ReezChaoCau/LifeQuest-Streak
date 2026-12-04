import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import type { GachaAction } from '@/data/repositories/gachaRepository';
import { DomainError } from '@/domain/errors';
import { performGacha } from '@/game/commands/gacha';
import { createId } from '@/lib/id';

interface Props {
  action: GachaAction;
  label: string;
  disabled?: boolean;
  tone?: 'primary' | 'secondary';
  onFeedback: (message: string, failed: boolean) => void;
  /** Called with the committed outcome, for example to open the reveal. */
  onResult?: (result: Awaited<ReturnType<typeof performGacha>>) => void;
}

/** Keep the same receipt id across network retries, including a lost response after commit. */
export function GachaActionButton({ action, label, disabled, tone, onFeedback, onResult }: Props) {
  const { t } = useTranslation();
  const pending = useRef<string | null>(null);
  const working = useRef(false);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(false);

  async function submit() {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    try {
      pending.current ??= createId();
      const result = await performGacha(pending.current, action);
      pending.current = null;
      setRetry(false);
      onResult?.(result);
      onFeedback(t(`gacha.${result.outcome}`, {
        name: t(`items.${result.itemId}.name`), rarity: t(`rewards.rarities.${result.rarity}`),
        stat: t(`gacha.stats.${result.stat}`), percent: result.percent,
      }), false);
    } catch (error) {
      if (error instanceof DomainError) {
        pending.current = null;
        setRetry(false);
        onFeedback(t(`equipment.errors.${error.message}`), true);
      } else {
        setRetry(true);
        onFeedback(t('gacha.retryHint'), true);
      }
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  return <Button label={retry ? t('gacha.retry') : label} tone={tone} disabled={busy || (!retry && disabled)} onPress={submit} />;
}
