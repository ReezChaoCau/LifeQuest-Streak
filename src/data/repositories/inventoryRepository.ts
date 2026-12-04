import { DomainError } from '@/domain/errors';
import { PersistenceError } from '@/data/errors';
import { supabase, throwIfError } from '@/data/supabase/client';
import { parseEquipment, parseInventoryEntry, parseItem } from '@/domain/schemas';
import type { Equipment, EquipmentSlot, InventoryEntry, Item, PlayerInventory } from '@/domain/types';

interface ItemRow {
  id: string;
  name: string;
  description: string;
  rarity: string;
  slot: string | null;
  strength_bonus: number;
  vitality_bonus: number;
  intelligence_bonus: number;
  agility_bonus: number;
  wisdom_bonus: number;
  gold_value: number;
}

interface InventoryRow {
  id: string;
  player_id: string;
  item_id: string;
  quantity: number;
  acquired_at: string;
  rolled_rarity: string | null;
  bonus_stat: string | null;
  bonus_percent: number | null;
  secondary_stat: string | null;
  secondary_percent: number | null;
}

interface EquipmentRow {
  player_id: string;
  weapon_item_id: string | null;
  armor_item_id: string | null;
  accessory_item_id: string | null;
  weapon_entry_id: string | null;
  armor_entry_id: string | null;
  accessory_entry_id: string | null;
}

function toItem(row: ItemRow): Item {
  return parseItem({
    id: row.id,
    name: row.name,
    description: row.description,
    rarity: row.rarity,
    slot: row.slot,
    statBonuses: {
      strength: row.strength_bonus,
      vitality: row.vitality_bonus,
      intelligence: row.intelligence_bonus,
      agility: row.agility_bonus,
      wisdom: row.wisdom_bonus,
    },
    goldValue: row.gold_value,
  });
}

function toEntry(row: InventoryRow): InventoryEntry {
  return parseInventoryEntry({
    id: row.id,
    playerId: row.player_id,
    itemId: row.item_id,
    quantity: row.quantity,
    acquiredAt: row.acquired_at,
    roll: row.rolled_rarity ? {
      rarity: row.rolled_rarity, stat: row.bonus_stat, percent: row.bonus_percent,
      secondary: row.secondary_stat ? { stat: row.secondary_stat, percent: row.secondary_percent } : undefined,
    } : undefined,
  });
}

function toEquipment(row: EquipmentRow): Equipment {
  return parseEquipment({
    playerId: row.player_id,
    weaponItemId: row.weapon_item_id,
    armorItemId: row.armor_item_id,
    accessoryItemId: row.accessory_item_id,
    entryIds: { weapon: row.weapon_entry_id, armor: row.armor_entry_id, accessory: row.accessory_entry_id },
  });
}

export async function listItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select(
      'id, name, description, rarity, slot, strength_bonus, vitality_bonus, intelligence_bonus, agility_bonus, wisdom_bonus, gold_value',
    )
    .order('name', { ascending: true });
  throwIfError(error, 'Could not load the item catalog.');
  return (data ?? []).map((row) => toItem(row as ItemRow));
}

export async function getInventory(playerId: string): Promise<PlayerInventory> {
  const { data: equipmentRow, error: equipmentError } = await supabase
    .from('equipment')
    .select('player_id, weapon_item_id, armor_item_id, accessory_item_id, weapon_entry_id, armor_entry_id, accessory_entry_id')
    .eq('player_id', playerId)
    .maybeSingle();
  throwIfError(equipmentError, 'Could not load equipment.');
  if (!equipmentRow) {
    throw new PersistenceError('No equipment save exists.');
  }

  const { data: entryRows, error: entryError } = await supabase
    .from('inventory_entries')
    .select('id, player_id, item_id, quantity, acquired_at, rolled_rarity, bonus_stat, bonus_percent, secondary_stat, secondary_percent')
    .eq('player_id', playerId)
    .order('acquired_at', { ascending: false });
  throwIfError(entryError, 'Could not load inventory.');

  return {
    playerId,
    entries: (entryRows ?? []).map((row) => toEntry(row as InventoryRow)),
    equipment: toEquipment(equipmentRow as EquipmentRow),
  };
}

export async function insertEmptyEquipment(playerId: string): Promise<void> {
  const { error } = await supabase.from('equipment').insert({
    player_id: playerId,
    weapon_item_id: null,
    armor_item_id: null,
    accessory_item_id: null,
  });
  throwIfError(error, 'Could not create equipment.');
}

export async function insertInventoryEntry(entry: InventoryEntry): Promise<void> {
  const { error } = await supabase.from('inventory_entries').insert({
    id: entry.id,
    player_id: entry.playerId,
    item_id: entry.itemId,
    quantity: entry.quantity,
    acquired_at: entry.acquiredAt,
  });
  throwIfError(error, 'Could not add inventory item.');
}

export async function saveEquipmentSlot(slot: EquipmentSlot, entryId: string | null): Promise<void> {
  const { error } = await supabase.rpc('set_equipment_slot', { p_slot: slot, p_entry_id: entryId });
  throwIfError(error, 'The equipment slot could not be updated.');
}

export async function buyShopItem(itemId: string): Promise<void> {
  const { error } = await supabase.rpc('buy_shop_item', { p_item_id: itemId });
  if (error && ['item_unknown', 'already_owned', 'gold_short'].includes(error.message)) {
    throw new DomainError(error.message);
  }
  throwIfError(error, 'Could not buy equipment.');
}
