import { useState } from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OddsBar } from '@/components/items/OddsBar';
import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityLabel } from '@/components/items/RarityLabel';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, CoinMark, EmptyState, InlineFeedback, Panel, Screen, SectionHeader } from '@/components/ui';
import { GACHA_CATALOG } from '@/domain/catalog/items';
import { GACHA_BASE_ODDS, GACHA_ROLL_COST, GACHA_STAT_CAP, GEAR_ROLL_COUNTS } from '@/domain/rules';
import { equippedGachaStats, gachaOdds } from '@/domain/services/gachaService';
import { ITEM_RARITIES } from '@/domain/types';
import type { GachaAction, GachaResult } from '@/data/repositories/gachaRepository';
import { formatGearEffects } from '@/features/equipment/itemText';
import { useGearAction } from '@/features/equipment/useGearAction';
import { formatNumber } from '@/lib/format';
import { useInventoryStore } from '@/stores/inventoryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useRevealStore } from '@/stores/revealStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

const HISTORY_LIMIT = 20;

export function GachaScreen() {
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const player = usePlayerStore((state) => state.player);
  const inventory = useInventoryStore((state) => state.inventory);
  const showReveal = useRevealStore((state) => state.show);
  const { submit, busy, retry, error } = useGearAction();
  const [history, setHistory] = useState<GachaResult[]>([]);
  const [lastDrawCount, setLastDrawCount] = useState(0);

  async function draw(action?: GachaAction) {
    const results = await submit(action);
    if (!results?.length) return;
    const strongest = results.reduce((best, result) =>
      ITEM_RARITIES.indexOf(result.rarity) > ITEM_RARITIES.indexOf(best.rarity) ? result : best);
    setHistory((items) => [...results, ...items].slice(0, HISTORY_LIMIT));
    setLastDrawCount(results.length);
    showReveal({ ...strongest, kind: 'rolled' });
  }

  const header = (
    <BackHeader eyebrow={t('rewards.title')} title={t('gachaScreen.title')} subtitle={t('gachaScreen.subtitle')} fallback="/rewards" />
  );

  if (!player || !inventory) {
    return (
      <Screen>
        {header}
        <AppText variant="caption">{t('character.saveNotReady')}</AppText>
      </Screen>
    );
  }

  const luck = equippedGachaStats(inventory).luckyRoll;
  const odds = gachaOdds(luck);
  const short = Math.max(0, GACHA_ROLL_COST - player.gold);

  const altar = (
    <Panel style={styles.altar}>
      <View style={styles.altarMark}>
        <View style={styles.altarDiamond} />
        <View style={styles.altarDiamondInner} />
        <AppText variant="display" color={colors.goldBright}>
          {GACHA_ROLL_COST}
        </AppText>
      </View>
      <AppText variant="caption" style={styles.center}>
        {t('gachaScreen.costLine', { cost: GACHA_ROLL_COST })}
      </AppText>
      <View style={styles.goldRow} accessible accessibilityLabel={t('rewards.goldLabel', { amount: player.gold })}>
        <CoinMark />
        <AppText variant="stat">{formatNumber(player.gold)}</AppText>
        <AppText variant="caption">{t('gachaScreen.onHand')}</AppText>
      </View>
      <View style={styles.drawButton}>
        {retry ? (
          <Button disabled={busy} label={t('gacha.retry')} onPress={() => void draw()} />
        ) : GEAR_ROLL_COUNTS.map((count) => (
          <Button key={count} tone={count === 1 ? 'primary' : 'secondary'}
            label={t('workshop.roll', { count, cost: count * GACHA_ROLL_COST })}
            disabled={busy || player.gold < count * GACHA_ROLL_COST}
            onPress={() => void draw({ kind: 'roll', count })} />
        ))}
      </View>
      {lastDrawCount > 1 ? (
        <AppText variant="caption" style={styles.center}>{t('workshop.batch', { count: lastDrawCount })}</AppText>
      ) : null}
      {short > 0 ? (
        <AppText variant="caption" style={styles.center}>
          {t('gachaScreen.short', { amount: short })}
        </AppText>
      ) : null}
      <InlineFeedback message={error} tone="danger" />
    </Panel>
  );

  const chances = (
    <Panel>
      <SectionHeader title={t('gachaScreen.odds')} />
      <OddsBar odds={odds} base={luck > 0 ? GACHA_BASE_ODDS : undefined} />
      <AppText variant="caption">
        {luck > 0
          ? t('gachaScreen.luckOn', { percent: luck, cap: GACHA_STAT_CAP.luckyRoll })
          : t('gachaScreen.luckOff', { cap: GACHA_STAT_CAP.luckyRoll })}
      </AppText>
    </Panel>
  );

  const recent = (
    <Panel>
      <SectionHeader title={t('gachaScreen.recent')} aside={history.length ? String(history.length) : undefined} />
      {history.length === 0 ? (
        <EmptyState icon="sparkles-outline" title={t('gachaScreen.recentEmptyTitle')} message={t('gachaScreen.recentEmptyMessage')} />
      ) : (
        history.map((drawn) => {
          const item = GACHA_CATALOG.find((piece) => piece.id === drawn.itemId);
          return (
            <View key={drawn.entryId} style={styles.historyRow}>
              {item ? <ItemGlyph slot={item.slot} rarity={drawn.rarity} size={36} /> : null}
              <View style={styles.historyText}>
                <AppText variant="body" numberOfLines={1}>
                  {t(`items.${drawn.itemId}.name`)}
                </AppText>
                <AppText variant="caption">
                  {formatGearEffects(drawn, t)}
                </AppText>
              </View>
              <RarityLabel rarity={drawn.rarity} />
            </View>
          );
        })
      )}
      {history.length > 0 ? (
        <Button label={t('reveal.viewInventory')} tone="secondary" onPress={() => router.push('/inventory')} />
      ) : null}
    </Panel>
  );

  const pool = (
    <Panel>
      <SectionHeader title={t('gachaScreen.pool')} aside={t('gachaScreen.poolCount', { count: GACHA_CATALOG.length })} />
      {[...ITEM_RARITIES].reverse().map((rarity) => {
        const pieces = GACHA_CATALOG.filter((piece) => piece.rarity === rarity);
        if (pieces.length === 0) return null;
        return (
          <View key={rarity} style={styles.poolGroup}>
            <RarityLabel rarity={rarity} pips />
            <AppText variant="caption" color={rarity === 'legendary' || rarity === 'epic' ? rarityColors[rarity].base : undefined}>
              {pieces.map((piece) => t(`items.${piece.id}.name`)).join(', ')}
            </AppText>
          </View>
        );
      })}
      <AppText variant="caption">{t('gachaScreen.poolNote')}</AppText>
    </Panel>
  );

  return (
    <Screen>
      {header}
      <ResponsiveColumns
        main={
          <>
            {altar}
            {chances}
          </>
        }
        aside={
          <>
            {recent}
            {pool}
          </>
        }
      />
    </Screen>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  altar: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    borderColor: colors.lineStrong,
  },
  altarMark: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  altarDiamond: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surfaceMuted,
    transform: [{ rotate: '45deg' }],
  },
  altarDiamondInner: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    transform: [{ rotate: '45deg' }],
  },
  center: {
    textAlign: 'center',
  },
  goldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  drawButton: {
    gap: spacing.sm,
    alignSelf: 'stretch',
    maxWidth: 360,
    width: '100%',
    marginHorizontal: 'auto',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  historyText: {
    flex: 1,
    minWidth: 0,
  },
  poolGroup: {
    gap: spacing.xs,
  },
}));
