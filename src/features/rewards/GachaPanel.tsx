import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, InlineFeedback, Panel, SectionHeader } from '@/components/ui';
import { GACHA_ROLL_COST } from '@/domain/rules';
import { equippedGachaStats, gachaOdds } from '@/domain/services/gachaService';
import { ITEM_RARITIES, type PlayerInventory } from '@/domain/types';
import { GachaActionButton } from '@/features/equipment/GachaActionButton';

import { RARITY_COLOR } from '@/features/equipment/rarityColor';
import { colors, spacing } from '@/theme';

export function GachaPanel({ inventory, gold }: { inventory: PlayerInventory; gold: number }) {
  const { t } = useTranslation();
  const [notice, setNotice] = useState<{ message: string; failed: boolean } | null>(null);
  const odds = gachaOdds(equippedGachaStats(inventory).luckyRoll);
  return (
    <Panel>
      <SectionHeader title={t('gacha.title')} />
      <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {ITEM_RARITIES.map((rarity, i) => (
          <View key={rarity} style={{ flex: odds[i], backgroundColor: RARITY_COLOR[rarity] }} />
        ))}
      </View>
      <View style={styles.legend}>
        {ITEM_RARITIES.map((rarity, i) => (
          <View key={rarity} style={styles.odds}>
            <AppText variant="caption" color={RARITY_COLOR[rarity]}>{t(`rewards.rarities.${rarity}`)}</AppText>
            <AppText variant="heading">{Number(odds[i]!.toFixed(2))}%</AppText>
          </View>
        ))}
      </View>
      <GachaActionButton action={{ kind: 'roll' }} label={t('gacha.draw', { cost: GACHA_ROLL_COST })}
        disabled={gold < GACHA_ROLL_COST} onFeedback={(message, failed) => setNotice({ message, failed })} />
      <InlineFeedback message={notice?.message ?? null} tone={notice?.failed ? 'danger' : undefined} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', height: 10, gap: 2, borderRadius: 5, overflow: 'hidden' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  odds: { flexGrow: 1, minWidth: 88, padding: spacing.sm, backgroundColor: colors.backgroundRaised, borderRadius: 8 },
});
