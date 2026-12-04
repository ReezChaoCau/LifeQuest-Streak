import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityFrame } from '@/components/items/RarityFrame';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText } from '@/components/ui/AppText';
import { findCatalogItem } from '@/domain/catalog/items';
import type { InventoryEntry } from '@/domain/types';
import { formatStatBonuses } from '@/features/equipment/itemText';
import { motion, spacing, useGameTheme } from '@/theme';

interface ItemTileProps {
  entry: InventoryEntry;
  selected?: boolean;
  equipped?: boolean;
  onPress?: () => void;
  /** Fixed tile width, so a grid lines up into even columns. */
  width?: number;
  /** Shared content height, so every tile in a grid is as tall as the tallest one. */
  contentMinHeight?: number;
  /** Reports this tile's natural content height. */
  onContentLayout?: (height: number) => void;
}

/** One owned copy: glyph, name, tier, base attributes and its own rolled bonus. */
export function ItemTile({ entry, selected = false, equipped = false, onPress, width, contentMinHeight, onContentLayout }: ItemTileProps) {
  const { colors } = useGameTheme();
  const { t } = useTranslation();
  const item = findCatalogItem(entry.itemId);
  const rarity = entry.roll?.rarity ?? item?.rarity;
  const name = item ? t(`items.${item.id}.name`) : t('character.unknownItem');
  const bonus = entry.roll ? t('gacha.bonus', { stat: t(`gacha.stats.${entry.roll.stat}`), percent: entry.roll.percent }) : null;
  const label = [name, rarity ? t(`rewards.rarities.${rarity}`) : null, bonus, equipped ? t('equipment.equipped') : null]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [width === undefined ? styles.press : { width }, pressed ? styles.pressed : null]}
    >
      <RarityFrame rarity={rarity} selected={selected} style={styles.frame}>
        {/* The outer box takes the grid's shared height; the inner one is measured at its natural height. */}
        <View style={contentMinHeight ? { minHeight: contentMinHeight } : null}>
          <View
            style={styles.content}
            onLayout={onContentLayout ? (event) => onContentLayout(event.nativeEvent.layout.height) : undefined}
          >
            <View style={styles.top}>
              {item ? <ItemGlyph slot={item.slot} rarity={rarity} /> : null}
              {equipped ? (
                <AppText variant="label" color={colors.sage}>
                  {t('equipment.equipped')}
                </AppText>
              ) : null}
            </View>
            <AppText variant="heading" numberOfLines={2}>
              {name}
            </AppText>
            {rarity ? <RarityLabel rarity={rarity} pips /> : null}
            {item ? (
              <AppText variant="caption" numberOfLines={2}>
                {formatStatBonuses(item.statBonuses, t)}
              </AppText>
            ) : null}
            {bonus ? (
              <AppText variant="caption" color={colors.goldBright} numberOfLines={2}>
                {bonus}
              </AppText>
            ) : null}
          </View>
        </View>
      </RarityFrame>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: {
    flexBasis: 160,
    flexGrow: 1,
    maxWidth: 260,
  },
  pressed: {
    opacity: motion.pressOpacity,
  },
  frame: {
    flexGrow: 1,
    minHeight: 176,
  },
  content: {
    gap: spacing.sm,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
