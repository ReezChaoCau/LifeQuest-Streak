import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText } from '@/components/ui';
import { findCatalogItem } from '@/domain/catalog/items';
import type { RolledBonus } from '@/domain/types';
import { formatGearEffects } from '@/features/equipment/itemText';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

interface GearCopyRowProps {
  itemId: string;
  roll: RolledBonus;
  onPress?: () => void;
  selected?: boolean;
  note?: string;
  disabled?: boolean;
}

export function GearCopyRow({ itemId, roll, onPress, selected, note, disabled }: GearCopyRowProps) {
  const { t } = useTranslation();
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const item = findCatalogItem(itemId);
  if (!item) return null;

  const name = t(`items.${itemId}.name`);
  const effects = formatGearEffects(roll, t);
  const choice = selected !== undefined;
  const tone = rarityColors[roll.rarity].base;
  return (
    <Pressable
      accessible
      accessibilityRole={choice ? 'checkbox' : onPress ? 'button' : 'text'}
      accessibilityLabel={[name, t(`rewards.rarities.${roll.rarity}`), effects, note].filter(Boolean).join(', ')}
      aria-checked={selected}
      accessibilityState={choice ? { checked: selected, disabled } : { disabled }}
      disabled={!onPress || disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
    >
      <View style={[styles.edge, { backgroundColor: tone }]} />
      <ItemGlyph slot={item.slot} rarity={roll.rarity} size={38} />
      <View style={styles.body}>
        <RarityLabel rarity={roll.rarity} />
        <AppText variant="heading">{name}</AppText>
        <AppText variant="caption">{effects}</AppText>
        {note ? <AppText variant="caption" color={colors.parchmentDim}>{note}</AppText> : null}
      </View>
      {onPress ? (
        <Ionicons name={choice ? selected ? 'checkbox' : 'square-outline' : 'chevron-forward'}
          size={19} color={disabled && !selected ? colors.faint : colors.gold} />
      ) : null}
    </Pressable>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.xs, backgroundColor: colors.surface, overflow: 'hidden',
  },
  edge: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  body: { flex: 1, minWidth: 0, gap: spacing.xs },
  selected: { borderColor: colors.gold, backgroundColor: colors.surfaceMuted },
  pressed: { backgroundColor: colors.surfaceMuted },
}));
