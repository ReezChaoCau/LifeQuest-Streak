import { playGacha, type GachaAction } from '@/data/repositories/gachaRepository';
import { refreshCollection } from '@/game/achievements/refreshCollection';

/** Reuse the request id if the response or the subsequent refresh is interrupted. */
export async function performGacha(requestId: string, action: GachaAction) {
  const outcome = await playGacha(requestId, action);
  await refreshCollection();
  return outcome;
}
