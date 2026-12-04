import { useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Panel, SectionHeader } from '@/components/ui';
import { FlameArt } from '@/features/streak/FlameArt';
import { FLAME_TIERS, flameTierFor, nextFlameTier } from '@/features/streak/flameTiers';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

/** The row of flame ranks, from Spark to Eternal, with the ones reached lit. */
export function FlameRanks({ days }: { days: number }) {
  const { id, colors, streakTone } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const current = days > 0 ? flameTierFor(days) : null;
  const next = nextFlameTier(days);
  const lit = streakTone.secured.color;
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewport = useRef(0);
  const currentEnd = useRef(0);
  // Children lay out before the scroller, so both call this once their size is known.
  const revealCurrent = () => {
    if (viewport.current === 0 || currentEnd.current === 0) return;
    scroller.current?.scrollTo({ x: Math.max(0, currentEnd.current - viewport.current * 0.6), animated: false });
  };

  return (
    <Panel>
      <SectionHeader
        title={t('streak.flame.title')}
        aside={current ? t('streak.flame.rank', { name: t(`streak.flame.tiers.${current.id}`) }) : undefined}
      />
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        onLayout={(event) => { viewport.current = event.nativeEvent.layout.width; revealCurrent(); }}
      >
        {FLAME_TIERS.map((tier, i) => {
          const reached = days >= tier.days;
          const isCurrent = current?.id === tier.id;
          return (
            <View
              key={tier.id}
              style={styles.step}
              onLayout={isCurrent ? (event) => {
                const { x, width } = event.nativeEvent.layout;
                currentEnd.current = x + width;
                revealCurrent();
              } : undefined}
            >
              {i > 0 ? <View style={[styles.link, reached ? { backgroundColor: lit } : null]} /> : null}
              <View
                style={[styles.rank, isCurrent ? [styles.current, { borderColor: lit }] : null]}
                accessible
                accessibilityLabel={`${t(`streak.flame.tiers.${tier.id}`)}, ${t('streak.markTitle', { count: tier.days })}`}
                accessibilityState={{ selected: isCurrent, disabled: !reached }}
              >
                <View style={reached ? null : styles.locked}>
                  <FlameArt tier={tier} height={40} detail="mini" outline={reached ? undefined : colors.muted} />
                </View>
                <AppText variant="caption" color={isCurrent ? colors.ivory : reached ? undefined : colors.muted}>
                  {t('streak.flame.dayShort', { count: tier.days })}
                </AppText>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <AppText variant="body" color={colors.parchment}>
        {next
          ? t('streak.flame.next', { name: t(`streak.flame.tiers.${next.id}`), count: next.days - days })
          : t('streak.flame.max')}
      </AppText>
      <AppText variant="caption">{t('streak.flame.body')}</AppText>
    </Panel>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  row: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  link: {
    width: spacing.md,
    height: 2,
    backgroundColor: colors.line,
  },
  rank: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: radius.sm,
    minWidth: 48,
  },
  current: {
    backgroundColor: colors.highlightSurface,
  },
  locked: {
    opacity: 0.55,
  },
}));
