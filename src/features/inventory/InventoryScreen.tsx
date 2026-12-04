import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { ItemTile } from '@/components/items/ItemTile';
import { RarityFrame } from '@/components/items/RarityFrame';
import { RarityLabel } from '@/components/items/RarityLabel';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, EmptyState, InlineFeedback, Panel, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { findCatalogItem } from '@/domain/catalog/items';
import { GACHA_STAT_CAP } from '@/domain/rules';
import { equippedEntry } from '@/domain/services/equipmentService';
import { equippedGachaStats } from '@/domain/services/gachaService';
import { EQUIPMENT_SLOTS, GACHA_STATS, ITEM_RARITIES, type EquipmentSlot, type InventoryEntry, type ItemRarity } from '@/domain/types';
import { equipmentErrorMessage } from '@/features/equipment/itemText';
import { FilterChip } from '@/features/inventory/FilterChip';
import { ItemDetail } from '@/features/inventory/ItemDetail';
import { equipItem } from '@/game/commands/equipItem';
import { unequipItem } from '@/game/commands/unequipItem';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { useInventoryStore } from '@/stores/inventoryStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

const TILE_MIN_WIDTH = 160;

function rarityOf(entry: InventoryEntry): ItemRarity | undefined {
  return entry.roll?.rarity ?? findCatalogItem(entry.itemId)?.rarity;
}

export function InventoryScreen() {
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const { isMobile } = useLayoutMode();
  const insets = useSafeAreaInsets();
  const inventory = useInventoryStore((state) => state.inventory);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rarityFilter, setRarityFilter] = useState<ItemRarity | 'all'>('all');
  const [slotFilter, setSlotFilter] = useState<EquipmentSlot | 'all'>('all');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ message: string; failed: boolean } | null>(null);
  const [gridWidth, setGridWidth] = useState(0);
  const [tileHeights, setTileHeights] = useState<Record<string, number>>({});

  const worn = useMemo(
    () => new Set(inventory ? EQUIPMENT_SLOTS.flatMap((slot) => equippedEntry(inventory, slot)?.id ?? []) : []),
    [inventory],
  );
  const bag = useMemo(() => {
    if (!inventory) return [];
    return inventory.entries
      .filter((entry) => !worn.has(entry.id))
      .filter((entry) => rarityFilter === 'all' || rarityOf(entry) === rarityFilter)
      .filter((entry) => slotFilter === 'all' || findCatalogItem(entry.itemId)?.slot === slotFilter)
      .sort((a, b) => {
        const tier = ITEM_RARITIES.indexOf(rarityOf(b) ?? 'common') - ITEM_RARITIES.indexOf(rarityOf(a) ?? 'common');
        return tier !== 0 ? tier : b.acquiredAt.localeCompare(a.acquiredAt);
      });
  }, [inventory, worn, rarityFilter, slotFilter]);

  const header = <BackHeader eyebrow={t('character.title')} title={t('inventory.title')} subtitle={t('inventory.subtitle')} fallback="/character" />;

  if (!inventory) {
    return (
      <Screen>
        {header}
        <AppText variant="caption">{t('character.saveNotReady')}</AppText>
      </Screen>
    );
  }

  // Even columns: as many tiles as fit at TILE_MIN_WIDTH, then share the row width out equally.
  const columns = gridWidth > 0 ? Math.max(1, Math.floor((gridWidth + spacing.md) / (TILE_MIN_WIDTH + spacing.md))) : 0;
  const tileWidth = columns > 0 ? Math.floor((gridWidth - 1 - spacing.md * (columns - 1)) / columns) : undefined;
  // Every tile grows to the tallest visible tile's content, so nothing is cut and rows line up.
  const tileHeight = bag.reduce((tallest, entry) => Math.max(tallest, tileHeights[entry.id] ?? 0), 0);

  const selected = inventory.entries.find((entry) => entry.id === selectedId);
  const totals = equippedGachaStats(inventory);
  const unequippedCount = inventory.entries.filter((entry) => !worn.has(entry.id)).length;

  async function equip(itemId: string, entryId: string) {
    setBusy(true);
    setNotice(null);
    try {
      const result = await equipItem(itemId, entryId);
      const name = t(`items.${result.itemId}.name`);
      setNotice({
        message: result.replacedItemId
          ? t('equipment.replaced', { name, previous: t(`items.${result.replacedItemId}.name`) })
          : t('equipment.equippedFeedback', { name }),
        failed: false,
      });
      setSelectedId(null);
    } catch (caught) {
      setNotice({ message: equipmentErrorMessage(caught, t), failed: true });
    } finally {
      setBusy(false);
    }
  }

  async function unequip(slot: EquipmentSlot) {
    setBusy(true);
    setNotice(null);
    try {
      const result = await unequipItem(slot);
      setNotice({ message: t('equipment.unequipped', { name: t(`items.${result.itemId}.name`) }), failed: false });
    } catch (caught) {
      setNotice({ message: equipmentErrorMessage(caught, t), failed: true });
    } finally {
      setBusy(false);
    }
  }

  const detail = selected ? (
    <ItemDetail
      inventory={inventory}
      entry={selected}
      busy={busy}
      onEquip={(itemId, entryId) => {
        equip(itemId, entryId).catch(() => undefined);
      }}
      onFeedback={(message, failed) => {
        if (failed) setNotice({ message, failed });
      }}
      onConsumed={() => setSelectedId(null)}
    />
  ) : null;

  const equipped = (
    <View style={styles.block}>
      <SectionHeader title={t('inventory.equipped')} aside={t('inventory.slotCount', { count: worn.size, total: EQUIPMENT_SLOTS.length })} />
      <View style={styles.slots}>
        {EQUIPMENT_SLOTS.map((slot) => {
          const copy = equippedEntry(inventory, slot);
          const item = copy ? findCatalogItem(copy.itemId) : undefined;
          const rarity = copy ? rarityOf(copy) : undefined;
          // The slot summary and Unequip are sibling buttons: a button inside a button is invalid
          // on web and lets one tap trigger both.
          return (
            <View key={slot} style={styles.slotPress}>
              <RarityFrame rarity={rarity} dashed={!copy} selected={copy?.id === selectedId} style={styles.slot}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={item ? `${t(`character.slots.${slot}`)}: ${t(`items.${item.id}.name`)}` : `${t(`character.slots.${slot}`)}: ${t('character.emptySlot')}`}
                  onPress={() => {
                    if (copy) setSelectedId(copy.id);
                    else setSlotFilter(slot);
                  }}
                  style={styles.slotSummary}
                >
                  <AppText variant="label">{t(`character.slots.${slot}`)}</AppText>
                  <ItemGlyph slot={slot} rarity={rarity} size={52} />
                  <AppText variant="heading" numberOfLines={2} color={item ? colors.ivory : colors.muted}>
                    {item ? t(`items.${item.id}.name`) : t('character.emptySlot')}
                  </AppText>
                  {rarity ? <RarityLabel rarity={rarity} /> : <AppText variant="caption">{t('inventory.emptyHint')}</AppText>}
                  {copy?.roll ? (
                    <AppText variant="caption" color={colors.goldBright}>
                      {t('gacha.bonus', { stat: t(`gacha.stats.${copy.roll.stat}`), percent: copy.roll.percent })}
                    </AppText>
                  ) : null}
                </Pressable>
                {copy ? (
                  <Button
                    label={t('equipment.unequip')}
                    tone="secondary"
                    disabled={busy}
                    onPress={() => {
                      unequip(slot).catch(() => undefined);
                    }}
                  />
                ) : null}
              </RarityFrame>
            </View>
          );
        })}
      </View>
    </View>
  );

  const bonuses = (
    <Panel>
      <SectionHeader title={t('inventory.bonuses')} />
      {GACHA_STATS.map((stat) => (
        <View key={stat} style={styles.meter}>
          <View style={styles.meterHead}>
            <AppText variant="body">{t(`gacha.stats.${stat}`)}</AppText>
            <AppText variant="heading" color={totals[stat] >= GACHA_STAT_CAP[stat] ? colors.goldBright : colors.ivory}>
              {t('inventory.ofCap', { value: totals[stat], cap: GACHA_STAT_CAP[stat] })}
            </AppText>
          </View>
          <ProgressBar value={totals[stat]} max={GACHA_STAT_CAP[stat]} />
        </View>
      ))}
      <AppText variant="caption">{t('inventory.bonusNote')}</AppText>
    </Panel>
  );

  const filters = (
    <View style={styles.filters}>
      <View style={styles.chipRow}>
        <FilterChip label={t('inventory.all')} active={rarityFilter === 'all'} onPress={() => setRarityFilter('all')} />
        {[...ITEM_RARITIES].reverse().map((rarity) => (
          <FilterChip
            key={rarity}
            label={t(`rewards.rarities.${rarity}`)}
            tone={rarityColors[rarity].base}
            active={rarityFilter === rarity}
            onPress={() => setRarityFilter(rarityFilter === rarity ? 'all' : rarity)}
          />
        ))}
      </View>
      <View style={styles.chipRow}>
        <FilterChip label={t('inventory.allSlots')} active={slotFilter === 'all'} onPress={() => setSlotFilter('all')} />
        {EQUIPMENT_SLOTS.map((slot) => (
          <FilterChip
            key={slot}
            label={t(`character.slots.${slot}`)}
            active={slotFilter === slot}
            onPress={() => setSlotFilter(slotFilter === slot ? 'all' : slot)}
          />
        ))}
      </View>
    </View>
  );

  const bagSection = (
    <View style={styles.block}>
      <SectionHeader title={t('inventory.bag')} aside={String(unequippedCount)} />
      {filters}
      {bag.length === 0 ? (
        <Panel>
          <EmptyState
            icon="cube-outline"
            title={inventory.entries.length === 0 ? t('equipment.inventoryEmptyTitle') : t('inventory.filterEmptyTitle')}
            message={inventory.entries.length === 0 ? t('equipment.inventoryEmptyMessage') : t('inventory.filterEmptyMessage')}
          />
          <Button label={t('gachaScreen.open')} tone="secondary" onPress={() => router.push('/gacha')} />
        </Panel>
      ) : (
        <View style={styles.grid} onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}>
          {bag.map((entry) => (
            <ItemTile
              key={entry.id}
              entry={entry}
              selected={entry.id === selectedId}
              onPress={() => setSelectedId(entry.id)}
              width={tileWidth}
              contentMinHeight={tileHeight || undefined}
              onContentLayout={(height) => {
                const rounded = Math.ceil(height);
                setTileHeights((current) => (current[entry.id] === rounded ? current : { ...current, [entry.id]: rounded }));
              }}
            />
          ))}
        </View>
      )}
    </View>
  );

  const aside = (
    <View style={styles.block}>
      <SectionHeader title={t('equipment.detail')} />
      {detail ?? (
        <Panel>
          <AppText variant="caption">{t('equipment.selectHint')}</AppText>
        </Panel>
      )}
    </View>
  );

  return (
    <Screen>
      {header}
      <InlineFeedback message={notice?.message ?? null} tone={notice?.failed ? 'danger' : 'success'} />
      {isMobile ? (
        <>
          {equipped}
          {bonuses}
          {bagSection}
          <Modal visible={Boolean(selected)} transparent animationType="slide" onRequestClose={() => setSelectedId(null)}>
            <Pressable style={styles.sheetScrim} accessibilityRole="button" accessibilityLabel={t('reveal.done')} onPress={() => setSelectedId(null)} />
            <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
              <View style={styles.grabber} />
              <ScrollView contentContainerStyle={styles.sheetBody}>
                {notice?.failed ? <InlineFeedback message={notice.message} tone="danger" /> : null}
                {detail}
                <Button label={t('reveal.done')} tone="secondary" onPress={() => setSelectedId(null)} />
              </ScrollView>
            </View>
          </Modal>
        </>
      ) : (
        <ResponsiveColumns
          main={
            <>
              {equipped}
              {bonuses}
              {bagSection}
            </>
          }
          aside={aside}
          stickyAside
        />
      )}
    </Screen>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  block: {
    gap: spacing.md,
  },
  slots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  slotPress: {
    flexBasis: 150,
    flexGrow: 1,
  },
  slot: {
    flexGrow: 1,
    minHeight: 220,
  },
  slotSummary: {
    flexGrow: 1,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  meter: {
    gap: spacing.xs,
  },
  meterHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.md,
  },
  filters: {
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  sheetScrim: {
    flex: 1,
    backgroundColor: colors.scrim,
  },
  sheet: {
    maxHeight: '82%',
    backgroundColor: colors.backgroundRaised,
    borderTopWidth: 1,
    borderColor: colors.lineStrong,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 3,
    backgroundColor: colors.lineStrong,
    marginVertical: spacing.sm,
  },
  sheetBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
}));
