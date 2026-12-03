import { buyShopItem } from '@/data/repositories/inventoryRepository';
import { refreshCollection } from '@/game/achievements/refreshCollection';

export async function purchaseItem(itemId: string) {
  await buyShopItem(itemId);
  return refreshCollection();
}
