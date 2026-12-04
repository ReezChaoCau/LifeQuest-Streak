import { playGacha, type GachaAction } from '@/data/repositories/gachaRepository';
import { refreshCollection } from '@/game/achievements/refreshCollection';

/** Reuse the request id if the response or the subsequent refresh is interrupted. */
export async function performGacha(requestId: string, action: GachaAction) {
  const outcome = await playGacha(requestId, action);
  try {
    await refreshCollection();
  } catch (cause) {
    // The mutation already committed. Preserve the receipt id even if refresh fails with a domain error.
    throw new Error('Could not refresh gear after the operation.', { cause });
  }
  return outcome;
}
