import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, Panel, SectionHeader } from '@/components/ui';
import { FlameArt } from '@/features/streak/FlameArt';
import { FLAME_TIERS, flameTierFor, nextFlameTier, type FlameTier } from '@/features/streak/flameTiers';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

/** Upcoming ranks shown after the current one. */
const UPCOMING = 5;

/** The current flame rank and the next five, with a window listing all of them. */
export function FlameRanks({ days }: { days: number }) {
  const { id, colors, streakTone } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const current = days > 0 ? flameTierFor(days) : null;
  const next = nextFlameTier(days);
  const start = current ? FLAME_TIERS.indexOf(current) : 0;
  const shown = FLAME_TIERS.slice(start, start + UPCOMING + (current ? 1 : 0));
  const lit = streakTone.secured.color;

  return (
    <Panel>
      <SectionHeader
        title={t('streak.flame.title')}
        aside={current ? t('streak.flame.rank', { name: t(`streak.flame.tiers.${current.id}`) }) : undefined}
      />
      <View style={[styles.row, shown.length === 1 ? styles.rowSingle : null]}>
        {shown.map((tier, i) => {
          const isCurrent = current?.id === tier.id;
          return (
            <View key={tier.id} style={[styles.step, i > 0 ? styles.stepGrow : null]}>
              {i > 0 ? <View style={styles.link} /> : null}
              <View
                style={[styles.rank, isCurrent ? [styles.current, { borderColor: lit }] : null]}
                accessible
                accessibilityLabel={`${t(`streak.flame.tiers.${tier.id}`)}, ${t('streak.markTitle', { count: tier.days })}`}
                accessibilityState={{ selected: isCurrent, disabled: !isCurrent }}
              >
                <FlameArt tier={tier} height={40} detail="mini" outline={isCurrent ? undefined : colors.muted} />
                <AppText variant="caption" color={isCurrent ? colors.ivory : colors.muted}>
                  {t('streak.flame.dayShort', { count: tier.days })}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>
      <AppText variant="body" color={colors.parchment}>
        {next
          ? t('streak.flame.next', { name: t(`streak.flame.tiers.${next.id}`), count: next.days - days })
          : t('streak.flame.max')}
      </AppText>
      <AppText variant="caption">{t('streak.flame.body')}</AppText>
      <View style={styles.action}>
        <Button label={t('streak.flame.viewAll')} tone="secondary" onPress={() => setShowAll(true)} />
      </View>
      <AllFlameRanks visible={showAll} days={days} current={current} onClose={() => setShowAll(false)} />
    </Panel>
  );
}

/** Every rank: reached ones in full colour, locked ones as outlined shapes. */
function AllFlameRanks({ visible, days, current, onClose }: { visible: boolean; days: number; current: FlameTier | null; onClose: () => void }) {
  const { id, colors, streakTone } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const columns = width < 560 ? 3 : 4;
  const reached = FLAME_TIERS.filter((tier) => days >= tier.days).length;
  const silhouette = { stroke: colors.muted, fill: colors.surfaceMuted };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.scrim, { backgroundColor: colors.scrim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('streak.flame.close')} />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.sheetHead}>
            <AppText variant="label">{t('streak.flame.allTitle')}</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel={t('streak.flame.close')} onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={22} color={colors.parchmentDim} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.grid}>
            {FLAME_TIERS.map((tier) => {
              const got = days >= tier.days;
              const isCurrent = current?.id === tier.id;
              const status = isCurrent ? 'current' : got ? 'reached' : 'locked';
              return (
                <View
                  key={tier.id}
                  style={[styles.tile, { width: `${100 / columns}%` }]}
                  accessible
                  accessibilityLabel={`${t(`streak.flame.tiers.${tier.id}`)}, ${t(`streak.flame.status.${status}`, { count: tier.days })}`}
                >
                  <View style={[styles.tileInner, isCurrent ? [styles.current, { borderColor: streakTone.secured.color }] : null]}>
                    <View style={styles.tileArt}>
                      <FlameArt tier={tier} height={84} silhouette={got ? undefined : silhouette} />
                    </View>
                    <AppText variant="body" style={styles.tileName} color={got ? colors.ivory : colors.parchmentDim}>
                      {t(`streak.flame.tiers.${tier.id}`)}
                    </AppText>
                    <AppText variant="caption" style={styles.center} color={isCurrent ? streakTone.secured.color : colors.muted}>
                      {t(`streak.flame.status.${status}`, { count: tier.days })}
                    </AppText>
                  </View>
                </View>
              );
            })}
          </ScrollView>
          <AppText variant="caption">{t('streak.flame.reachedCount', { count: reached, total: FLAME_TIERS.length })}</AppText>
        </View>
      </View>
    </Modal>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  rowSingle: {
    justifyContent: 'center',
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepGrow: {
    flex: 1,
  },
  link: {
    flex: 1,
    minWidth: spacing.xs,
    height: 2,
    marginHorizontal: 2,
    marginBottom: spacing.lg,
    backgroundColor: colors.line,
  },
  rank: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: radius.sm,
    minWidth: 44,
  },
  current: {
    backgroundColor: colors.highlightSurface,
  },
  action: {
    alignSelf: 'flex-start',
  },
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '90%',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
  },
  tile: {
    padding: spacing.xs,
  },
  tileInner: {
    alignItems: 'center',
    gap: 2,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  tileArt: {
    height: 84,
    justifyContent: 'flex-end',
    marginBottom: spacing.xs,
  },
  tileName: {
    textAlign: 'center',
    fontWeight: '600',
  },
  center: {
    textAlign: 'center',
  },
}));
