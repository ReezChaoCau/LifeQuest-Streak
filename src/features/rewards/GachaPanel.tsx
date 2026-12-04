import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { OddsBar } from '@/components/items/OddsBar';
import { AppText, Button, Panel, SectionHeader } from '@/components/ui';
import { GACHA_ROLL_COST } from '@/domain/rules';
import { equippedGachaStats, gachaOdds } from '@/domain/services/gachaService';
import type { PlayerInventory } from '@/domain/types';

/** Entry point to the gacha screen from Rewards, with the current odds at a glance. */
export function GachaPanel({ inventory, gold }: { inventory: PlayerInventory; gold: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const odds = gachaOdds(equippedGachaStats(inventory).luckyRoll);
  return (
    <Panel>
      <SectionHeader title={t('gacha.title')} aside={t('gachaScreen.costShort', { cost: GACHA_ROLL_COST })} />
      <AppText variant="body">{t('gachaScreen.entry')}</AppText>
      <OddsBar odds={odds} legend={false} />
      <Button
        label={gold >= GACHA_ROLL_COST ? t('gachaScreen.open') : t('gachaScreen.openShort')}
        onPress={() => router.push('/gacha')}
      />
    </Panel>
  );
}
