import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GachaAction, GachaResult } from '@/data/repositories/gachaRepository';
import { DomainError } from '@/domain/errors';
import { performGacha } from '@/game/commands/gacha';
import { createId } from '@/lib/id';

export function useGearAction() {
  const { t } = useTranslation();
  const request = useRef<{ id: string; action: GachaAction } | null>(null);
  const working = useRef(false);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(action?: GachaAction): Promise<GachaResult[] | undefined> {
    if (working.current || (!request.current && !action)) return undefined;
    if (!request.current && action) request.current = { id: createId(), action };
    const pending = request.current;
    if (!pending) return undefined;
    working.current = true;
    setBusy(true);
    setError(null);
    try {
      const results = await performGacha(pending.id, pending.action);
      request.current = null;
      setRetry(false);
      return results;
    } catch (cause) {
      if (cause instanceof DomainError) {
        request.current = null;
        setRetry(false);
        setError(t(`equipment.errors.${cause.message}`));
      } else {
        setRetry(true);
        setError(t('gacha.retryHint'));
      }
      return undefined;
    } finally {
      working.current = false;
      setBusy(false);
    }
  }

  return { submit, busy, retry, error };
}
