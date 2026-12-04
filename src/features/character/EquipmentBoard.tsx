import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineFeedback } from '@/components/ui/InlineFeedback';
import { Panel } from '@/components/ui/Panel';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { findCatalogItem } from '@/domain/catalog/items';
import { equippedEntry } from '@/domain/services/equipmentService';
import { EQUIPMENT_SLOTS, type EquipmentSlot } from '@/domain/types';
import { equipmentErrorMessage, formatGearEffects, formatStatBonuses } from '@/features/equipment/itemText';
import { equipItem } from '@/game/commands/equipItem';
import { unequipItem } from '@/game/commands/unequipItem';
import { useInventoryStore } from '@/stores/inventoryStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

export function EquipmentBoard() {
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const inventory = useInventoryStore((state) => state.inventory);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!inventory) {
    return null;
  }

  const entry = inventory.entries.find((copy) => copy.id === selectedId);
  const selected = entry ? findCatalogItem(entry.itemId) : undefined;
  const occupied = selected ? equippedEntry(inventory, selected.slot) : undefined;
  const replacing = occupied && occupied.id !== selectedId;


  async function equip(itemId: string, copyId: string) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const result = await equipItem(itemId, copyId);
      const name = t(`items.${result.itemId}.name`);
      setNotice(
        result.replacedItemId
          ? t('equipment.replaced', { name, previous: t(`items.${result.replacedItemId}.name`) })
          : t('equipment.equippedFeedback', { name }),
      );
      setSelectedId(copyId);
    } catch (caught) {
      setError(equipmentErrorMessage(caught, t));
    } finally {
      setBusy(false);
    }
  }

  async function unequip(slot: EquipmentSlot) {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const result = await unequipItem(slot);
      setNotice(t('equipment.unequipped', { name: t(`items.${result.itemId}.name`) }));
    } catch (caught) {
      setError(equipmentErrorMessage(caught, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.section}>
      <SectionHeader title={t('character.equipment')} />
      <InlineFeedback message={notice} />
      <InlineFeedback message={error} tone="danger" />
      <Panel>
        {EQUIPMENT_SLOTS.map((slot) => {
          const copy = equippedEntry(inventory, slot);
          const item = copy ? findCatalogItem(copy.itemId) : undefined;
          const rarity = copy?.roll?.rarity ?? item?.rarity;
          return (
            <View key={slot} style={styles.slot}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  if (copy) {
                    setSelectedId(copy.id);
                  }
                }}
                style={({ pressed }) => [styles.slotCopy, pressed ? styles.pressed : null]}
              >
                <AppText variant="label">{t(`character.slots.${slot}`)}</AppText>
                <AppText variant="heading">{item ? t(`items.${item.id}.name`) : t('character.emptySlot')}</AppText>
                {item ? (
                  <AppText variant="caption" color={colors.goldBright}>
                    {formatStatBonuses(item.statBonuses, t)}
                    {copy?.roll ? ` · ${formatGearEffects(copy.roll, t)}` : null}
                  </AppText>
                ) : null}
              </Pressable>
              {item && rarity ? (
                <View style={styles.slotMeta}>
                  <Badge label={t(`rewards.rarities.${rarity}`)} color={rarityColors[rarity].base} />
                  <Button
                    label={t('equipment.unequip')}
                    tone="secondary"
                    disabled={busy}
                    onPress={() => {
                      unequip(slot).catch(() => undefined);
                    }}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </Panel>

      <SectionHeader title={t('equipment.inventory')} aside={String(inventory.entries.length)} />
      {inventory.entries.length === 0 ? (
        <Panel>
          <EmptyState icon="cube-outline" title={t('equipment.inventoryEmptyTitle')} message={t('equipment.inventoryEmptyMessage')} />
        </Panel>
      ) : (
        inventory.entries.map((entry) => {
          const item = findCatalogItem(entry.itemId);
          const equipped = item && equippedEntry(inventory, item.slot)?.id === entry.id;
          const rarity = entry.roll?.rarity ?? item?.rarity;
          const selectedRow = entry.id === selectedId;
          return (
            <Pressable
              key={entry.id}
              accessibilityRole="button"
              onPress={() => setSelectedId(entry.id)}
              style={({ pressed }) => [selectedRow ? styles.selected : null, pressed ? styles.pressed : null]}
            >
              <Panel>
                <View style={styles.titleRow}>
                  <AppText variant="heading" style={styles.name}>
                    {item ? t(`items.${item.id}.name`) : t('character.unknownItem')}
                  </AppText>
                  {rarity ? <Badge label={t(`rewards.rarities.${rarity}`)} color={rarityColors[rarity].base} /> : null}
                </View>
                {item ? (
                  <>
                    <AppText variant="caption">
                      {equipped
                        ? t('equipment.slotLineEquipped', {
                            slot: t(`character.slots.${item.slot}`),
                            equipped: t('equipment.equipped'),
                          })
                        : t('equipment.slotLine', { slot: t(`character.slots.${item.slot}`) })}
                    </AppText>
                    <AppText variant="body" color={colors.goldBright}>
                      {formatStatBonuses(item.statBonuses, t)}
                      {entry.roll ? ` · ${formatGearEffects(entry.roll, t)}` : null}
                    </AppText>
                  </>
                ) : null}
              </Panel>
            </Pressable>
          );
        })
      )}

      <Panel>
        {selected && entry ? (
          <View style={styles.detail}>
            <AppText variant="label">{t('equipment.detail')}</AppText>
            <AppText variant="heading">{t(`items.${selected.id}.name`)}</AppText>
            <AppText variant="caption">{t(`items.${selected.id}.description`)}</AppText>
            <AppText variant="body" color={colors.goldBright}>
              {formatStatBonuses(selected.statBonuses, t)}
            </AppText>
            {entry.roll ? <AppText variant="body">{formatGearEffects(entry.roll, t)}</AppText> : null}
            {replacing ? (
              <AppText variant="caption">{t('equipment.replaceHint', { name: t(`items.${occupied.itemId}.name`) })}</AppText>
            ) : null}
            {occupied?.id === entry.id ? (
              <AppText variant="label" color={colors.sage}>
                {t('equipment.equipped')}
              </AppText>
            ) : (
              <Button
                label={replacing ? t('equipment.replace') : t('equipment.equip')}
                disabled={busy}
                onPress={() => {
                  equip(selected.id, entry.id).catch(() => undefined);
                }}
              />
            )}
            {entry.roll && entry.roll.rarity !== 'legendary' && occupied?.id !== entry.id ? (
              <Button label={t('workshop.title')} tone="secondary"
                onPress={() => router.push({ pathname: '/upgrade', params: { target: entry.id } })} />
            ) : null}
          </View>
        ) : (
          <AppText variant="caption">{t('equipment.selectHint')}</AppText>
        )}
      </Panel>
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  slot: {
    gap: spacing.sm,
  },
  slotCopy: {
    gap: spacing.xs,
    minHeight: 44,
    justifyContent: 'center',
  },
  slotMeta: {
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  name: {
    flex: 1,
    flexShrink: 1,
  },
  selected: {
    borderWidth: 1,
    borderColor: colors.goldDeep,
  },
  pressed: {
    opacity: 0.72,
  },
  detail: {
    gap: spacing.sm,
  },
}));
