import { markStreakGiftClaimed, resetStreakGiftClaim } from '@/data/repositories/streakRepository';
import { DomainError } from '@/domain/errors';
import type { StreakGift } from '@/domain/types';
import { nowIso } from '@/lib/time';
import { useStreakStore } from '@/stores/streakStore';

/**
 * Opens a milestone gift once. `open` comes from the Items & Gacha engine
 * (section 1): it grants one item of at least `gift.minRarity` plus
 * `gift.gachaRolls` rolls, and returns whatever the reveal screen needs.
 * The gift is marked claimed first, so a double tap cannot open it twice; if
 * `open` throws, the claim is undone and the gift stays available.
 */
export async function claimStreakGift<T>(giftId: string, open: (gift: StreakGift) => Promise<T>): Promise<T> {
  const gift = useStreakStore.getState().gifts.find((item) => item.id === giftId);
  if (!gift || gift.claimedAt !== null) {
    throw new DomainError('not_found');
  }
  const claimedAt = nowIso();
  if (!(await markStreakGiftClaimed(giftId, claimedAt))) {
    throw new DomainError('not_found');
  }
  try {
    const result = await open(gift);
    useStreakStore.getState().replaceGift({ ...gift, claimedAt });
    return result;
  } catch (error: unknown) {
    await resetStreakGiftClaim(giftId);
    throw error;
  }
}
