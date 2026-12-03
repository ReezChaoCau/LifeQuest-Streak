import { rarityColors } from '@/theme';
import type { ItemRarity } from '@/domain/types';

export const RARITY_COLOR: Record<ItemRarity, string> = {
  common: rarityColors.common.base,
  uncommon: rarityColors.uncommon.base,
  rare: rarityColors.rare.base,
  epic: rarityColors.epic.base,
  legendary: rarityColors.legendary.base,
};

export const RARITY_GLOW: Record<ItemRarity, string> = {
  common: rarityColors.common.glow,
  uncommon: rarityColors.uncommon.glow,
  rare: rarityColors.rare.glow,
  epic: rarityColors.epic.glow,
  legendary: rarityColors.legendary.glow,
};
