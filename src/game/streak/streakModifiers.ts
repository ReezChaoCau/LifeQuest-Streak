import { getInventory } from '@/data/repositories/inventoryRepository';
import { equippedGachaStats } from '@/domain/services/gachaService';

export async function currentStreakDoubleChance(playerId: string): Promise<number> {
  return equippedGachaStats(await getInventory(playerId)).doubleStreak / 100;
}
