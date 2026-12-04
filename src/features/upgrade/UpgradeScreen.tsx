import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityLabel } from '@/components/items/RarityLabel';
import { GearNavigation } from '@/features/equipment/GearNavigation';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, EmptyState, InlineFeedback, Panel, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { getUpgradeFailureStreak } from '@/data/repositories/gachaRepository';
import { findCatalogItem } from '@/domain/catalog/items';
import { MAX_UPGRADE_MATERIALS } from '@/domain/rules';
import { upgradePreview, workshopGroups, workshopSuccessChance } from '@/domain/services/gachaService';
import { ITEM_RARITIES, type ItemRarity } from '@/domain/types';
import { GearCopyRow } from '@/features/equipment/GearCopyRow';
import { useGearAction } from '@/features/equipment/useGearAction';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useRevealStore } from '@/stores/revealStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

type Review = { targetId: string; rarity: ItemRarity; materials: string[] };

export function UpgradeScreen({ initialTarget }: { initialTarget?: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { isMobile } = useLayoutMode();
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const inventory = useInventoryStore((state) => state.inventory);
  const reveal = useRevealStore((state) => state.show);
  const [targetId, setTargetId] = useState(initialTarget);
  const [chosen, setChosen] = useState<string[]>([]);
  const [review, setReview] = useState<Review>();
  const [failures, setFailures] = useState<number | null>(null);
  const [chanceError, setChanceError] = useState(false);
  useEffect(() => {
    let mounted = true;
    getUpgradeFailureStreak().then((count) => {
      if (mounted) { setFailures(count); setChanceError(false); }
    }).catch(() => { if (mounted) setChanceError(true); });
    return () => { mounted = false; };
  }, []);
  const { busy, retry, error, submit } = useGearAction();
  const groups = useMemo(() => inventory ? workshopGroups(inventory) : undefined, [inventory]);
  const groupsOfCopies = groups ? [...groups.values()] : [];
  const bases = groupsOfCopies.filter((group) => group.length > 1)
    .flatMap((group) => group.filter((copy) => copy.roll.rarity !== 'legendary'))
    .sort((a, b) => ITEM_RARITIES.indexOf(b.roll.rarity) - ITEM_RARITIES.indexOf(a.roll.rarity));
  const target = targetId ? groupsOfCopies.flat().find((entry) => entry.id === targetId && entry.roll.rarity !== 'legendary') : undefined;
  const model = target && findCatalogItem(target.itemId);
  const materials = target ? (groups?.get(target.itemId) ?? []).filter((entry) => entry.id !== target.id)
    .sort((a, b) => ITEM_RARITIES.indexOf(a.roll.rarity) - ITEM_RARITIES.indexOf(b.roll.rarity)) : [];
  const selected = materials.filter((entry) => chosen.includes(entry.id));
  const chance = target ? workshopSuccessChance(target.roll.rarity, selected.length, failures ?? 0) : 0;
  const preview = target && upgradePreview(target.roll);
  const reviewing = !!(target && review && review.targetId === target.id && review.rarity === target.roll.rarity
    && selected.length === review.materials.length && selected.every((copy) => review.materials.includes(copy.id)));

  function chooseBase(id?: string) {
    setTargetId(id);
    setChosen([]);
    setReview(undefined);
  }

  async function upgrade() {
    if (!retry && (!reviewing || !review)) return;
    const results = await submit(retry || !review ? undefined : {
      kind: 'upgrade', targetId: review.targetId, targetRarity: review.rarity, materialIds: review.materials,
    });
    const result = results?.[0];
    if (!result) return;
    chooseBase();
    setFailures(null);
    getUpgradeFailureStreak().then((count) => {
      setFailures(count);
      setChanceError(false);
    }).catch(() => setChanceError(true));
    reveal({ ...result, kind: result.outcome === 'destroyed' ? 'destroyed' : 'upgraded' });
  }

  const header = <BackHeader eyebrow={t('inventory.title')} title={t('workshop.title')} subtitle={t('workshop.subtitle')} fallback="/inventory" />;
  if (!inventory) return <Screen>{header}<AppText variant="caption">{t('character.saveNotReady')}</AppText></Screen>;

  const picker = (
    <Panel>
      <SectionHeader title={t('workshop.readyBases')} aside={String(bases.length)} />
      {bases.length ? (
        <>
          <AppText variant="caption">{t('workshop.selectBase')}</AppText>
          <View style={styles.baseGrid}>
            {bases.map((entry) => (
              <View key={entry.id} style={[styles.baseCell, isMobile ? styles.baseCellMobile : null]}>
                <GearCopyRow itemId={entry.itemId} roll={entry.roll} disabled={busy || retry}
                  note={t('workshop.matchCount', { count: (groups?.get(entry.itemId)?.length ?? 1) - 1 })}
                  onPress={() => chooseBase(entry.id)} />
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <EmptyState icon="hammer-outline" title={t('workshop.noPair')} message={t('workshop.noCopies')} />
          <Button label={t('gachaScreen.open')} onPress={() => router.push('/gacha')} />
          <Button label={t('inventory.open')} tone="secondary" onPress={() => router.push('/inventory')} />
        </>
      )}
    </Panel>
  );

  const recipe = target && model && preview ? (
    <Panel style={styles.recipe}>
      <SectionHeader title={t('workshop.base')} />
      <View style={styles.identity}>
        <ItemGlyph slot={model.slot} rarity={target.roll.rarity} size={56} />
        <View style={styles.identityText}>
          <AppText variant="heading">{t(`items.${target.itemId}.name`)}</AppText>
          <View style={styles.tiers}>
            <RarityLabel rarity={target.roll.rarity} />
            <MaterialCommunityIcons name="arrow-right" size={16} color={colors.muted} />
            <RarityLabel rarity={preview.rarity} />
          </View>
        </View>
      </View>
      <View style={styles.forecast}>
        <AppText variant="label">{t('workshop.ifSuccessful')}</AppText>
        <AppText variant="body">{t(`gacha.stats.${target.roll.stat}`)}  {target.roll.percent}% → {preview.percent}%</AppText>
        {preview.secondaryChance > 0 ? (
          <AppText variant="caption">{t('workshop.newEffect', { chance: preview.secondaryChance })}</AppText>
        ) : null}
        {target.roll.secondary ? <AppText variant="caption">{t('workshop.keepEffect', {
          effect: t(`gacha.stats.${target.roll.secondary.stat}`), percent: target.roll.secondary.percent,
        })}</AppText> : null}
      </View>
      <Button label={t('workshop.changeBase')} tone="secondary" disabled={busy || retry} onPress={() => chooseBase()} />
    </Panel>
  ) : null;

  const chanceSummary = (
    <View style={styles.chance} accessibilityLiveRegion="polite">
      <View style={styles.badgeLine}>
        <AppText variant="label">{t('workshop.chanceLabel')}</AppText>
        <AppText variant="stat" color={colors.goldBright}>{selected.length && failures !== null ? `${chance}%` : '—'}</AppText>
      </View>
      <ProgressBar value={selected.length && failures !== null ? chance : 0} max={100}
        fill={rarityColors[preview?.rarity ?? 'common'].base} />
    </View>
  );
  const actions = target && materials.length ? (
    reviewing ? (
      <View style={styles.actions}>
        <AppText variant="caption" color={colors.danger}>{t('workshop.risk', {
          count: selected.length, chance: 100 - chance, name: t(`items.${target.itemId}.name`),
        })}</AppText>
        {!retry ? <Button label={t('workshop.confirm')} disabled={busy || failures === null} onPress={() => void upgrade()} /> : null}
        <Button label={t('workshop.editSelection')} tone="secondary" disabled={busy || retry} onPress={() => setReview(undefined)} />
      </View>
    ) : (
      <Button label={t('workshop.review')} disabled={busy || retry || failures === null || !selected.length} onPress={() => setReview({
        targetId: target.id, rarity: target.roll.rarity, materials: selected.map((entry) => entry.id),
      })} />
    )
  ) : null;
  const chanceAside = (
    <Panel>
      {chanceSummary}
      <AppText variant="caption">{target
        ? failures !== null
          ? t('workshop.failureProgress', { count: failures, bonus: Math.min(20, Math.max(0, failures - 2) * 5) })
          : t('workshop.loadingChance')
        : t('workshop.selectBase')}</AppText>
      {actions}
    </Panel>
  );

  const attempt = target && preview ? (
    <Panel>
      <SectionHeader title={t(reviewing ? 'workshop.reviewTitle' : 'workshop.materials')}
        aside={`${selected.length}/${MAX_UPGRADE_MATERIALS}`} />
      {!materials.length ? (
        <>
          <AppText variant="caption">{t('workshop.noCopies')}</AppText>
          <Button label={t('gachaScreen.open')} tone="secondary" onPress={() => router.push('/gacha')} />
        </>
      ) : (
        <>
          {!reviewing ? <AppText variant="caption">{t('workshop.materialHint', { max: MAX_UPGRADE_MATERIALS })}</AppText> : null}
          {(reviewing ? selected : materials).map((entry) => {
            const checked = selected.some((copy) => copy.id === entry.id);
            return (
              <GearCopyRow key={entry.id} itemId={entry.itemId} roll={entry.roll}
                selected={reviewing ? undefined : checked}
                disabled={busy || retry || (!checked && selected.length >= MAX_UPGRADE_MATERIALS)}
                onPress={reviewing ? undefined : () => {
                  setReview(undefined);
                  setChosen(checked ? chosen.filter((value) => value !== entry.id) : [...selected.map((copy) => copy.id), entry.id]);
                }} />
            );
          })}
          {isMobile && failures !== null ? (
            <AppText variant="caption">{t('workshop.failureProgress', {
              count: failures, bonus: Math.min(20, Math.max(0, failures - 2) * 5),
            })}</AppText>
          ) : isMobile ? <AppText variant="caption">{t('workshop.loadingChance')}</AppText> : null}
        </>
      )}
    </Panel>
  ) : null;

  return (
    <Screen footer={isMobile ? (
      <View style={styles.mobileChance}>
        {chanceSummary}
        {selected.length || reviewing ? actions : null}
      </View>
    ) : undefined}>
      {header}
      <GearNavigation active="upgrade" />
      {retry ? <Button label={t('gacha.retry')} disabled={busy || failures === null} onPress={() => void upgrade()} /> : null}
      <InlineFeedback message={error} tone="danger" />
      {chanceError ? <Button label={t('workshop.retryChance')} tone="secondary" onPress={() => {
        setChanceError(false);
        getUpgradeFailureStreak().then(setFailures).catch(() => setChanceError(true));
      }} /> : null}
      {isMobile ? (
        target ? <View style={styles.mobileStack}>{recipe}{attempt}</View> : picker
      ) : (
        <ResponsiveColumns main={target ? attempt : picker}
          aside={<View style={styles.asideStack}>{chanceAside}{recipe}</View>} stickyAside />
      )}
    </Screen>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  baseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  baseCell: { flexBasis: '48%', flexGrow: 0, flexShrink: 1 },
  baseCellMobile: { flexBasis: '100%' },
  recipe: { borderColor: colors.lineStrong },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  identityText: { flex: 1, minWidth: 0, gap: spacing.sm },
  tiers: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  forecast: { padding: spacing.md, gap: spacing.sm, backgroundColor: colors.surfaceMuted, borderRadius: radius.xs },
  chance: { gap: spacing.sm },
  badgeLine: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.sm },
  asideStack: { gap: spacing.lg },
  mobileStack: { gap: spacing.lg },
  mobileChance: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm },
  actions: { gap: spacing.sm },
}));
