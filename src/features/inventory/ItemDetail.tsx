import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityFrame } from '@/components/items/RarityFrame';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText, Button } from '@/components/ui';
import { findCatalogItem } from '@/domain/catalog/items';
import { UPGRADE_SUCCESS } from '@/domain/rules';
import { equippedEntry } from '@/domain/services/equipmentService';
import { upgradeMaterials } from '@/domain/services/gachaService';
import { ITEM_RARITIES, type InventoryEntry, type PlayerInventory } from '@/domain/types';
import { GachaActionButton } from '@/features/equipment/GachaActionButton';
import { formatStatBonuses } from '@/features/equipment/itemText';
import { useRevealStore } from '@/stores/revealStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

interface ItemDetailProps {
  inventory: PlayerInventory;
  entry: InventoryEntry;
  busy: boolean;
  onEquip: (itemId: string, entryId: string) => void;
  onFeedback: (message: string, failed: boolean) => void;
  onConsumed: () => void;
}

/** Everything about one copy, with equip and the duplicate upgrade and its risk spelled out. */
export function ItemDetail({ inventory, entry, busy, onEquip, onFeedback, onConsumed }: ItemDetailProps) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const showReveal = useRevealStore((state) => state.show);
  const item = findCatalogItem(entry.itemId);
  if (!item) return null;

  const rarity = entry.roll?.rarity ?? item.rarity;
  const occupied = equippedEntry(inventory, item.slot);
  const wearing = occupied?.id === entry.id;
  const replacing = occupied && !wearing;
  const materials = upgradeMaterials(inventory, entry);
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
        <AppText variant="body">{t('gacha.bonus', { stat: t(`gacha.stats.${entry.roll.stat}`), percent: entry.roll.percent })}</AppText>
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
        <View style={styles.upgrade}>
          <View style={styles.rule} />
          <AppText variant="label">{t('inventory.upgradeTitle')}</AppText>
          <View style={styles.path}>
            <RarityLabel rarity={rarity} />
            <AppText variant="caption">{t('inventory.to')}</AppText>
            <RarityLabel rarity={nextRarity} />
          </View>
          <AppText variant="heading" color={colors.goldBright}>
            {t('inventory.chance', { chance: UPGRADE_SUCCESS[rarity] })}
          </AppText>
          <AppText variant="caption" color={colors.danger}>
            {t('inventory.lossWarning')}
          </AppText>
          {materials.length === 0 ? (
            <AppText variant="caption">{t('inventory.noMaterial', { name })}</AppText>
          ) : (
            materials.map((material) => (
              <GachaActionButton
                key={entry.id + material.id}
                tone="secondary"
                action={{ kind: 'upgrade', targetId: entry.id, materialId: material.id, targetRarity: rarity }}
                label={t('gacha.useCopy', {
                  rarity: t(`rewards.rarities.${material.roll.rarity}`),
                  bonus: t('gacha.bonus', { stat: t(`gacha.stats.${material.roll.stat}`), percent: material.roll.percent }),
                })}
                onFeedback={onFeedback}
                onResult={(result) => {
                  showReveal({
                    kind: result.outcome === 'destroyed' ? 'destroyed' : 'upgraded',
                    itemId: result.itemId,
                    rarity: result.rarity,
                    stat: result.stat,
                    percent: result.percent,
                  });
                  if (result.outcome === 'destroyed') onConsumed();
                }}
              />
            ))
          )}
        </View>
      ) : null}
      {wearing && entry.roll && nextRarity ? <AppText variant="caption">{t('inventory.unequipToUpgrade')}</AppText> : null}
    </RarityFrame>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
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
  upgrade: {
    gap: spacing.sm,
  },
  rule: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: spacing.xs,
  },
  path: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
}));
