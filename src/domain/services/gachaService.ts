import { EXTRA_MATERIAL_SUCCESS, GACHA_BASE_ODDS, GACHA_MAX_LUCK_ODDS, GACHA_SECONDARY_ODDS, GACHA_STAT_CAP, MAX_UPGRADE_MATERIALS, MAX_UPGRADE_SUCCESS, UPGRADE_PITY_CAP, UPGRADE_PITY_START, UPGRADE_PITY_STEP, UPGRADE_PRIMARY_GAIN, UPGRADE_SUCCESS } from '@/domain/rules';
import { equippedEntry } from '@/domain/services/equipmentService';
import { EQUIPMENT_SLOTS, ITEM_RARITIES, type EquipmentSlot, type GachaStat, type InventoryEntry, type ItemRarity, type PlayerInventory, type RolledBonus } from '@/domain/types';

export function equippedGachaStats(
  inventory: PlayerInventory,
  preview?: { slot: EquipmentSlot; entry: InventoryEntry },
): Record<GachaStat, number> {
  const total = { coinBoost: 0, luckyRoll: 0, doubleStreak: 0 };
  for (const slot of EQUIPMENT_SLOTS) {
    const roll = (preview?.slot === slot ? preview.entry : equippedEntry(inventory, slot))?.roll;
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

/** Rolled, unequipped copies by model. A Legendary copy can be material, but never a base. */
export function workshopGroups(inventory: PlayerInventory) {
  const worn = new Set(EQUIPMENT_SLOTS.map((slot) => equippedEntry(inventory, slot)?.id));
  const groups = new Map<string, RolledEntry[]>();
  for (const entry of inventory.entries) {
    if (!isRolled(entry) || worn.has(entry.id)) continue;
    const group = groups.get(entry.itemId);
    if (group) group.push(entry);
    else groups.set(entry.itemId, [entry]);
  }
  return groups;
}

function isRolled(entry: InventoryEntry): entry is RolledEntry {
  return entry.roll !== undefined;
}

export function upgradeMaterials(inventory: PlayerInventory, target: InventoryEntry): RolledEntry[] {
  if (!target.roll || target.roll.rarity === 'legendary') return [];
  const group = workshopGroups(inventory).get(target.itemId);
  if (!group?.some((entry) => entry.id === target.id)) return [];
  return group.filter((entry) => entry.id !== target.id);
}

/** Mirrors the successful promotion in play_gear_workshop; the new secondary stat is random. */
export function upgradePreview(roll: RolledBonus) {
  const rarity = ITEM_RARITIES[ITEM_RARITIES.indexOf(roll.rarity) + 1];
  if (!rarity) return undefined;
  return {
    rarity,
    percent: Math.min(GACHA_STAT_CAP[roll.stat], roll.percent + UPGRADE_PRIMARY_GAIN[roll.stat]),
    secondaryChance: roll.secondary ? 0 : GACHA_SECONDARY_ODDS[rarity],
  };
}

export function workshopSuccessChance(rarity: ItemRarity, materialCount: number, failures = 0): number {
  if (rarity === 'legendary' || materialCount < 1 || materialCount > MAX_UPGRADE_MATERIALS) return 0;
  return Math.min(MAX_UPGRADE_SUCCESS, UPGRADE_SUCCESS[rarity] + EXTRA_MATERIAL_SUCCESS * (materialCount - 1)
    + Math.min(UPGRADE_PITY_CAP, Math.max(0, Math.floor(failures) - UPGRADE_PITY_START + 1) * UPGRADE_PITY_STEP));
}
