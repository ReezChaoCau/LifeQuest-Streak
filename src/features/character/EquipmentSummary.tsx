import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText, Button, Panel, SectionHeader } from '@/components/ui';
import { findCatalogItem } from '@/domain/catalog/items';
import { equippedEntry } from '@/domain/services/equipmentService';
import { EQUIPMENT_SLOTS } from '@/domain/types';
import { useInventoryStore } from '@/stores/inventoryStore';
import { spacing, useGameTheme } from '@/theme';

/** Worn pieces at a glance. Equipping, filtering and upgrades live on the inventory screen. */
export function EquipmentSummary() {
  const { colors } = useGameTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const inventory = useInventoryStore((state) => state.inventory);
  if (!inventory) return null;

  return (
    <View style={styles.section}>
      <SectionHeader title={t('character.equipment')} aside={t('inventory.ownedCount', { count: inventory.entries.length })} />
      <Panel>
        {EQUIPMENT_SLOTS.map((slot) => {
          const copy = equippedEntry(inventory, slot);
          const item = copy ? findCatalogItem(copy.itemId) : undefined;
          const rarity = copy?.roll?.rarity ?? item?.rarity;
          return (
            <View key={slot} style={styles.row}>
              <ItemGlyph slot={slot} rarity={rarity} size={40} />
              <View style={styles.copy}>
                <AppText variant="label">{t(`character.slots.${slot}`)}</AppText>
                <AppText variant="body" color={item ? colors.ivory : colors.muted} numberOfLines={1}>
                  {item ? t(`items.${item.id}.name`) : t('character.emptySlot')}
                </AppText>
              </View>
              {rarity ? <RarityLabel rarity={rarity} /> : null}
            </View>
          );
        })}
        <Button label={t('inventory.open')} onPress={() => router.push('/inventory')} />
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
});
