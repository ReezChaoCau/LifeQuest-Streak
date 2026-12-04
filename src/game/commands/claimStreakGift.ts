import { getInventory } from '@/data/repositories/inventoryRepository';
import { openStreakGift } from '@/data/repositories/streakRepository';
import { DomainError } from '@/domain/errors';
import { refreshCollection } from '@/game/achievements/refreshCollection';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useStreakStore } from '@/stores/streakStore';

export async function claimStreakGift(giftId: string) {
  const gift = useStreakStore.getState().gifts.find((item) => item.id === giftId);
  if (!gift || gift.claimedAt !== null) {
    throw new DomainError('not_found');
  }
  const result = await openStreakGift(giftId);
  useStreakStore.getState().replaceGift({ ...gift, claimedAt: result.claimedAt });
  const inventory = useInventoryStore.getState();
  try {
    await refreshCollection();
  } catch (error: unknown) {
    // The reward was committed in the database. Keep the inventory cache honest.
    if (inventory.inventory) {
      try {
        inventory.setInventory(await getInventory(gift.playerId), inventory.items);
      } catch (refreshError: unknown) {
        console.warn('Inventory could not be refreshed.', refreshError);
      }
    }
    console.warn('Collection progress could not be refreshed.', error);
  }
  return result;
}
