import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OddsBar } from '@/components/items/OddsBar';
import { RarityLabel } from '@/components/items/RarityLabel';
import { GearNavigation } from '@/features/equipment/GearNavigation';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, CoinMark, EmptyState, InlineFeedback, Panel, Screen, SectionHeader } from '@/components/ui';
import { GACHA_CATALOG } from '@/domain/catalog/items';
import { GACHA_BASE_ODDS, GACHA_ROLL_COST, GACHA_SECONDARY_ODDS, GACHA_STAT_CAP, GEAR_ROLL_COUNTS } from '@/domain/rules';
import { equippedGachaStats, gachaOdds } from '@/domain/services/gachaService';
import { ITEM_RARITIES } from '@/domain/types';
import type { GachaAction, GachaResult } from '@/data/repositories/gachaRepository';
import { GearCopyRow } from '@/features/equipment/GearCopyRow';
import { useGearAction } from '@/features/equipment/useGearAction';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { formatNumber } from '@/lib/format';
import { useInventoryStore } from '@/stores/inventoryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useRevealStore } from '@/stores/revealStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

const HISTORY_LIMIT = 20;

export function GachaScreen() {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const { isMobile } = useLayoutMode();
  const player = usePlayerStore((state) => state.player);
  const inventory = useInventoryStore((state) => state.inventory);
  const showReveal = useRevealStore((state) => state.show);
  const { submit, busy, retry, error } = useGearAction();
  const [history, setHistory] = useState<GachaResult[]>([]);
  const [showOdds, setShowOdds] = useState(false);
  const [showPool, setShowPool] = useState(false);
  const [lastDrawCount, setLastDrawCount] = useState(0);

  async function draw(action?: GachaAction) {
    const results = await submit(action);
    if (!results?.length) return;
    const strongest = results.reduce((best, result) =>
      ITEM_RARITIES.indexOf(result.rarity) > ITEM_RARITIES.indexOf(best.rarity) ? result : best);
    setHistory((items) => [...results, ...items].slice(0, HISTORY_LIMIT));
    setLastDrawCount(results.length);
    showReveal({
      ...strongest,
      kind: 'rolled',
      batch: results.length > 1
        ? [...results]
          .sort((a, b) => ITEM_RARITIES.indexOf(b.rarity) - ITEM_RARITIES.indexOf(a.rarity))
          .map((result) => ({ ...result, kind: 'rolled' as const }))
        : undefined,
    });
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

  const ownedEntries = new Set(inventory.entries.map((entry) => entry.id));
  const ownedModels = new Set(inventory.entries.map((entry) => entry.itemId));
  const collected = GACHA_CATALOG.filter((item) => ownedModels.has(item.id)).length;
  const altar = (
    <Panel style={styles.altar}>
      <View style={styles.banner}>
        <View style={styles.altarMark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.altarDiamond} />
          <View style={styles.altarDiamondInner} />
          <MaterialCommunityIcons name="treasure-chest" size={42} color={colors.goldBright} />
        </View>
        <View style={styles.wallet} accessible accessibilityLabel={t('rewards.goldLabel', { amount: player.gold })}>
          <AppText variant="label">{t('gachaScreen.balance')}</AppText>
          <View style={styles.goldRow}>
            <CoinMark /><AppText variant="stat">{formatNumber(player.gold)}</AppText>
          </View>
        </View>
      </View>
      {retry ? (
        <Button disabled={busy} label={t('gacha.retry')} onPress={() => void draw()} />
      ) : (
        <View style={styles.drawButtons}>
          {GEAR_ROLL_COUNTS.map((count) => {
            const cost = count * GACHA_ROLL_COST;
            const disabled = busy || player.gold < cost;
            const primary = count === 1 && !disabled;
            const text = disabled ? colors.muted : primary ? colors.ink : colors.goldBright;
            return (
              <Pressable key={count} accessibilityRole="button" accessibilityState={{ disabled }}
                accessibilityLabel={t('workshop.roll', { count, cost })} disabled={disabled}
                onPress={() => void draw({ kind: 'roll', count })}
                style={({ pressed }) => [styles.drawChoice, primary && styles.primary, disabled && styles.disabled, pressed && styles.pressed]}>
                <AppText variant="heading" color={text}>×{count}</AppText>
                <AppText variant="caption" color={text}>{t('gachaScreen.cost', { cost })}</AppText>
              </Pressable>
            );
          })}
        </View>
      )}
      {short > 0 ? (
        <>
          <AppText variant="caption">{t('gachaScreen.short', { amount: short })}</AppText>
          <Button label={t('navigation.quests')} tone="secondary" onPress={() => router.push('/quests?filter=today')} />
        </>
      ) : null}
      <InlineFeedback message={error} tone="danger" />
    </Panel>
  );

  const chances = (
    <Panel>
      {isMobile ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t('gachaScreen.odds')} aria-expanded={showOdds} accessibilityState={{ expanded: showOdds }}
          onPress={() => setShowOdds(!showOdds)} style={styles.oddsToggle}>
          <AppText variant="label">{t('gachaScreen.odds')}</AppText>
          <MaterialCommunityIcons name={showOdds ? 'chevron-up' : 'chevron-down'} size={20} color={colors.gold} />
        </Pressable>
      ) : <SectionHeader title={t('gachaScreen.odds')} />}
      <OddsBar legend={!isMobile || showOdds} odds={odds} base={luck > 0 ? GACHA_BASE_ODDS : undefined} />
      {!isMobile || showOdds ? <AppText variant="caption">
        {luck > 0
          ? t('gachaScreen.luckOn', { percent: luck, cap: GACHA_STAT_CAP.luckyRoll })
          : t('gachaScreen.luckOff', { cap: GACHA_STAT_CAP.luckyRoll })}
      </AppText> : null}
    </Panel>
  );

  const recent = (
    <Panel>
      <SectionHeader title={t('gachaScreen.recent')} aside={history.length ? String(history.length) : undefined} />
      {history.length === 0 ? (
        <EmptyState icon="sparkles-outline" title={t('gachaScreen.recentEmptyTitle')} message={t('gachaScreen.recentEmptyMessage')} />
      ) : (
        <>
          {lastDrawCount > 1 ? <AppText variant="caption">{t('workshop.batch', { count: lastDrawCount })}</AppText> : null}
          {history.map((drawn, index) => (
            <View key={drawn.entryId} style={styles.group}>
              {index === lastDrawCount ? <SectionHeader title={t('gachaScreen.earlier')} /> : null}
              <GearCopyRow itemId={drawn.itemId} roll={drawn}
                onPress={ownedEntries.has(drawn.entryId) ? () => router.push({ pathname: '/inventory', params: { entry: drawn.entryId } }) : undefined}
                note={ownedEntries.has(drawn.entryId) ? undefined : t('inventory.copyGone')} />
            </View>
          ))}
        </>
      )}
    </Panel>
  );

  const pool = (
    <Panel>
      <SectionHeader title={t('gachaScreen.pool')} aside={t('gachaScreen.collected', { count: collected, total: GACHA_CATALOG.length })} />
      {showPool ? [...ITEM_RARITIES].reverse().map((rarity) => (
        <View key={rarity} style={styles.group}>
          <RarityLabel rarity={rarity} pips />
          <AppText variant="caption" color={colors.goldBright}>
            {t('gachaScreen.secondaryChance', { chance: GACHA_SECONDARY_ODDS[rarity] })}
          </AppText>
          <AppText variant="caption">
            {GACHA_CATALOG.filter((piece) => piece.rarity === rarity).map((piece) => t(`items.${piece.id}.name`)).join(' · ')}
          </AppText>
        </View>
      )) : null}
      <Button label={t(showPool ? 'gachaScreen.hidePool' : 'gachaScreen.showPool')} tone="secondary" onPress={() => setShowPool(!showPool)} />
    </Panel>
  );

  return (
    <Screen>
      {header}
      <GearNavigation active="gacha" />
      <ResponsiveColumns
        main={
          <>
            {altar}
            {isMobile ? chances : null}
            {recent}
          </>
        }
        aside={
          <>
            {isMobile ? null : chances}
            {pool}
          </>
        }
      />
    </Screen>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  altar: { borderColor: colors.lineStrong },
  banner: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xl, padding: spacing.lg, backgroundColor: colors.surfaceMuted, borderRadius: radius.xs,
  },
  altarMark: { width: 84, height: 84, alignItems: 'center', justifyContent: 'center' },
  altarDiamond: {
    position: 'absolute', width: 58, height: 58, borderWidth: 1,
    borderColor: colors.goldDeep, backgroundColor: colors.surface, transform: [{ rotate: '45deg' }],
  },
  altarDiamondInner: {
    position: 'absolute', width: 48, height: 48, borderWidth: 1,
    borderColor: colors.lineStrong, transform: [{ rotate: '45deg' }],
  },
  wallet: { gap: spacing.xs },
  goldRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  drawButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  drawChoice: {
    flexGrow: 1, flexBasis: 66, minHeight: 64, alignItems: 'center', justifyContent: 'center',
    gap: 2, borderWidth: 1, borderColor: colors.goldDeep, borderRadius: radius.xs,
  },
  primary: { backgroundColor: colors.gold, borderColor: colors.gold },
  disabled: { backgroundColor: colors.track, borderColor: colors.line },
  pressed: { opacity: 0.8 },
  oddsToggle: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  group: { gap: spacing.sm },
}));
