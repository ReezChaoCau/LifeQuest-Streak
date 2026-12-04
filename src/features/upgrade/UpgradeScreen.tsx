import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemTile } from '@/components/items/ItemTile';
import { RarityLabel } from '@/components/items/RarityLabel';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, InlineFeedback, Panel, Screen, SectionHeader } from '@/components/ui';
import { MAX_UPGRADE_MATERIALS } from '@/domain/rules';
import { equippedEntry } from '@/domain/services/equipmentService';
import { upgradeMaterials, workshopSuccessChance } from '@/domain/services/gachaService';
import { EQUIPMENT_SLOTS, ITEM_RARITIES } from '@/domain/types';
import { useGearAction } from '@/features/equipment/useGearAction';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useRevealStore } from '@/stores/revealStore';
import { spacing, useGameTheme } from '@/theme';

export function UpgradeScreen({ initialTarget }: { initialTarget?: string }) {
  const { t } = useTranslation();
  const { colors } = useGameTheme();
  const inventory = useInventoryStore((state) => state.inventory);
  const reveal = useRevealStore((state) => state.show);
  const [targetId, setTargetId] = useState(initialTarget);
  const [chosen, setChosen] = useState<string[]>([]);
  const { busy, retry, error, submit } = useGearAction();
  const equippedIds = new Set(inventory ? EQUIPMENT_SLOTS.map((slot) => equippedEntry(inventory, slot)?.id) : []);
  const eligible = (inventory?.entries ?? []).filter((entry) => entry.roll && entry.roll.rarity !== 'legendary' && !equippedIds.has(entry.id));
  const target = eligible.find((entry) => entry.id === targetId);
  const rarity = target?.roll?.rarity;
  const materials = inventory && target ? upgradeMaterials(inventory, target) : [];
  const selected = chosen.filter((id) => materials.some((item) => item.id === id));
  const next = rarity ? ITEM_RARITIES[ITEM_RARITIES.indexOf(rarity) + 1] : undefined;

  function toggle(id: string) {
    if (busy || retry) return;
    setChosen((current) => current.includes(id)
      ? current.filter((key) => key !== id)
      : selected.length < MAX_UPGRADE_MATERIALS ? [...selected, id] : current);
  }

  async function upgrade() {
    const results = await submit(retry ? undefined : target && rarity && selected.length
      ? { kind: 'upgrade', targetId: target.id, targetRarity: rarity, materialIds: selected }
      : undefined);
    const result = results?.[0];
    if (!result) return;
    setChosen([]);
    if (result.outcome === 'destroyed' || result.rarity === 'legendary') setTargetId(undefined);
    reveal({ ...result, kind: result.outcome === 'destroyed' ? 'destroyed' : 'upgraded' });
  }

  return (
    <Screen>
      <BackHeader eyebrow={t('inventory.title')} title={t('workshop.title')} subtitle={t('workshop.subtitle')} fallback="/inventory" />
      <ResponsiveColumns
        main={
          <Panel>
            <SectionHeader title={t(target ? 'workshop.materials' : 'workshop.base')}
              aside={target ? `${selected.length}/${MAX_UPGRADE_MATERIALS}` : undefined} />
            <View style={styles.grid}>
              {target
                ? materials.map((entry) => <ItemTile key={entry.id} entry={entry}
                    selected={selected.includes(entry.id)} onPress={() => toggle(entry.id)} />)
                : eligible.map((entry) => <ItemTile key={entry.id} entry={entry} onPress={() => {
                    if (busy || retry) return;
                    setTargetId(entry.id);
                    setChosen([]);
                  }} />)}
            </View>
            {target && materials.length === 0 ? <AppText variant="caption">{t('workshop.noCopies')}</AppText> : null}
            {!target && eligible.length === 0 ? <AppText variant="caption">{t('workshop.noBase')}</AppText> : null}
          </Panel>
        }
        aside={
          <Panel>
            <SectionHeader title={t('workshop.base')} />
            {target && rarity && next ? (
              <>
                <AppText variant="heading">{t(`items.${target.itemId}.name`)}</AppText>
                <View style={styles.tiers}>
                  <RarityLabel rarity={rarity} />
                  <AppText variant="caption">{t('inventory.to')}</AppText>
                  <RarityLabel rarity={next} />
                </View>
                <AppText variant="heading" color={colors.goldBright}>
                  {t('inventory.chance', { chance: workshopSuccessChance(rarity, Math.max(1, selected.length)) })}
                </AppText>
                <AppText variant="caption">{t('workshop.consumed')}</AppText>
                <AppText variant="caption" color={colors.danger}>{t('workshop.failed')}</AppText>
                <Button label={t('workshop.changeBase')} tone="secondary" disabled={busy || retry}
                  onPress={() => { setTargetId(undefined); setChosen([]); }} />
              </>
            ) : <AppText variant="caption">{t('workshop.selectBase')}</AppText>}
            {target || retry ? (
              <Button label={t(retry ? 'gacha.retry' : 'workshop.confirm')}
                disabled={busy || (!retry && selected.length === 0)} onPress={() => void upgrade()} />
            ) : null}
            <InlineFeedback message={error} tone="danger" />
          </Panel>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tiers: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
});
