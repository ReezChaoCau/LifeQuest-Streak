import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityFrame } from '@/components/items/RarityFrame';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText, Button } from '@/components/ui';
import { findCatalogItem } from '@/domain/catalog/items';
import { equippedEntry } from '@/domain/services/equipmentService';
import { ITEM_RARITIES, type InventoryEntry, type PlayerInventory } from '@/domain/types';
import { formatGearEffects, formatStatBonuses } from '@/features/equipment/itemText';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

interface ItemDetailProps {
  inventory: PlayerInventory;
  entry: InventoryEntry;
  busy: boolean;
  onEquip: (itemId: string, entryId: string) => void;
}

/** Everything about one copy, with actions to equip it or open the workshop. */
export function ItemDetail({ inventory, entry, busy, onEquip }: ItemDetailProps) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const item = findCatalogItem(entry.itemId);
  if (!item) return null;

  const rarity = entry.roll?.rarity ?? item.rarity;
  const occupied = equippedEntry(inventory, item.slot);
  const wearing = occupied?.id === entry.id;
  const replacing = occupied && !wearing;
  const nextRarity = ITEM_RARITIES[ITEM_RARITIES.indexOf(rarity) + 1];
  const name = t(`items.${item.id}.name`);

  return (
    <RarityFrame rarity={rarity} selected style={styles.frame}>
      <View style={styles.head}>
        <ItemGlyph slot={item.slot} rarity={rarity} size={64} />
        <View style={styles.headText}>
          <AppText variant="heading">{name}</AppText>
          <RarityLabel rarity={rarity} pips />
          <AppText variant="caption">{t(`character.slots.${item.slot}`)}</AppText>
        </View>
      </View>
      <AppText variant="caption">{t(`items.${item.id}.description`)}</AppText>
      <AppText variant="body" color={colors.goldBright}>
        {formatStatBonuses(item.statBonuses, t)}
      </AppText>
      {entry.roll ? (
        <AppText variant="body">{formatGearEffects(entry.roll, t)}</AppText>
      ) : (
        <AppText variant="caption">{t('inventory.noRoll')}</AppText>
      )}

      {wearing ? (
        <AppText variant="label" color={colors.sage}>
          {t('equipment.equipped')}
        </AppText>
      ) : (
        <>
          {replacing ? (
            <AppText variant="caption">{t('equipment.replaceHint', { name: t(`items.${occupied.itemId}.name`) })}</AppText>
          ) : null}
          <Button
            label={replacing ? t('equipment.replace') : t('equipment.equip')}
            disabled={busy}
            onPress={() => onEquip(item.id, entry.id)}
          />
        </>
      )}

      {entry.roll && nextRarity && !wearing ? (
        <Button label={t('workshop.title')} tone="secondary"
          onPress={() => router.push({ pathname: '/upgrade', params: { target: entry.id } })} />
      ) : null}
      {wearing && entry.roll && nextRarity ? <AppText variant="caption">{t('inventory.unequipToUpgrade')}</AppText> : null}
    </RarityFrame>
  );
}

const stylesByTheme = createThemedStyles(() => StyleSheet.create({
  frame: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headText: {
    flex: 1,
    gap: spacing.xs,
  },
}));
