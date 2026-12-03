import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, InlineFeedback, Panel, SectionHeader } from '@/components/ui';
import { GACHA_ROLL_COST } from '@/domain/rules';
import { equippedGachaStats, gachaOdds } from '@/domain/services/gachaService';
import { ITEM_RARITIES, type PlayerInventory } from '@/domain/types';
import { GachaActionButton } from '@/features/equipment/GachaActionButton';

export function GachaPanel({ inventory, gold }: { inventory: PlayerInventory; gold: number }) {
  const { t } = useTranslation();
  const [notice, setNotice] = useState<{ message: string; failed: boolean } | null>(null);
  const odds = gachaOdds(equippedGachaStats(inventory).luckyRoll);
  return (
    <Panel>
      <SectionHeader title={t('gacha.title')} />
      <AppText variant="caption">{ITEM_RARITIES.map((rarity, i) =>
        `${t(`rewards.rarities.${rarity}`)} ${Number(odds[i]!.toFixed(2))}%`).join(' · ')}</AppText>
      <GachaActionButton action={{ kind: 'roll' }} label={t('gacha.draw', { cost: GACHA_ROLL_COST })}
        disabled={gold < GACHA_ROLL_COST} onFeedback={(message, failed) => setNotice({ message, failed })} />
      <InlineFeedback message={notice?.message ?? null} tone={notice?.failed ? 'danger' : undefined} />
    </Panel>
  );
}
