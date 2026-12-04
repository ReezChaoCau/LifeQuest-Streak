import { EXTRA_MATERIAL_SUCCESS, GACHA_BASE_ODDS, GACHA_MAX_LUCK_ODDS, GACHA_STAT_CAP, MAX_UPGRADE_MATERIALS, MAX_UPGRADE_SUCCESS, UPGRADE_SUCCESS } from '@/domain/rules';
import { equippedEntry } from '@/domain/services/equipmentService';
import { EQUIPMENT_SLOTS, type GachaStat, type InventoryEntry, type ItemRarity, type PlayerInventory, type RolledBonus } from '@/domain/types';

export function equippedGachaStats(inventory: PlayerInventory): Record<GachaStat, number> {
  const total = { coinBoost: 0, luckyRoll: 0, doubleStreak: 0 };
  for (const slot of EQUIPMENT_SLOTS) {
    const roll = equippedEntry(inventory, slot)?.roll;
    if (!roll) continue;
    for (const effect of roll.secondary ? [roll, roll.secondary] : [roll]) {
      total[effect.stat] = Math.min(GACHA_STAT_CAP[effect.stat], total[effect.stat] + effect.percent);
    }
  }
  return total;
}

/** Percentages in ITEM_RARITIES order. Interpolate percentage points across the two tables. */
export function gachaOdds(luckyRoll: number): number[] {
  const fraction = Math.min(GACHA_STAT_CAP.luckyRoll, Math.max(0, luckyRoll)) / GACHA_STAT_CAP.luckyRoll;
  return GACHA_BASE_ODDS.map((base, i) => base + (GACHA_MAX_LUCK_ODDS[i]! - base) * fraction);
}

type RolledEntry = InventoryEntry & { roll: RolledBonus };

export function upgradeMaterials(inventory: PlayerInventory, target: InventoryEntry): RolledEntry[] {
  if (!target.roll || target.roll.rarity === 'legendary') return [];
  const worn = new Set(EQUIPMENT_SLOTS.map((slot) => equippedEntry(inventory, slot)?.id));
  if (worn.has(target.id)) return [];
  return inventory.entries.filter((entry): entry is RolledEntry =>
    entry.roll !== undefined && entry.id !== target.id && entry.itemId === target.itemId && !worn.has(entry.id));
}

export function workshopSuccessChance(rarity: ItemRarity, materialCount: number): number {
  if (rarity === 'legendary' || materialCount < 1 || materialCount > MAX_UPGRADE_MATERIALS) return 0;
  return Math.min(MAX_UPGRADE_SUCCESS, UPGRADE_SUCCESS[rarity] + EXTRA_MATERIAL_SUCCESS * (materialCount - 1));
}
