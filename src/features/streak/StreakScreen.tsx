import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { RarityLabel } from '@/components/items/RarityLabel';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, InlineFeedback, Panel, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { streakGiftsThrough } from '@/domain/catalog/streakGifts';
import { GACHA_STAT_CAP } from '@/domain/rules';
import { FlameRanks } from '@/features/streak/FlameRanks';
import { flameTierFor } from '@/features/streak/flameTiers';
import { StreakFlame } from '@/features/streak/StreakFlame';
import { useStreakStatus } from '@/features/streak/streakStatus';
import { StreakRecoveryPanel } from '@/features/streak/StreakRecoveryPanel';
import { claimStreakGift } from '@/game/commands/claimStreakGift';
import { buildStreakRecap } from '@/game/streak/streakRecap';
import { useRevealStore } from '@/stores/revealStore';
import { useStreakRecapStore } from '@/stores/streakRecapStore';
import { useStreakStore } from '@/stores/streakStore';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function StreakScreen() {
  const { id, streakTone, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const status = useStreakStatus();
  const showReveal = useRevealStore((state) => state.show);
  const gifts = useStreakStore((state) => state.gifts);
  const streakState = useStreakStore((state) => state.state);
  const showRecap = useStreakRecapStore((state) => state.show);
  const claiming = useRef(false);
  const [busy, setBusy] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const tone = streakTone[status.state];

  const openGift = async (id: string, milestoneDays: number) => {
    if (claiming.current) return;
    claiming.current = true;
    setBusy(true);
    setClaimError(null);
    try {
      const result = await claimStreakGift(id);
      showReveal({ ...result, kind: 'gift', milestoneDays });
    } catch (error) {
      const reason = error instanceof Error && error.message.includes('not_found')
        ? 'streakCore.claimHistoryMissing'
        : 'streakCore.claimFailed';
      setClaimError(t(reason));
    } finally {
      claiming.current = false;
      setBusy(false);
    }
  };

  const hero = (
    <Panel style={[styles.hero, { borderColor: status.state === 'atRisk' ? tone.color : colors.lineStrong }]}>
      <StreakFlame state={status.state} days={status.days} dayRemaining={status.dayRemaining} size={84} />
      <AppText variant="display" style={styles.bigCount} color={status.days > 0 ? colors.ivory : colors.muted}>
        {status.days}
      </AppText>
      <AppText variant="heading" style={styles.center}>
        {t('streak.daysUnitLong', { count: status.days })}
      </AppText>
      {status.days > 0 ? (
        <AppText variant="label" color={tone.color === colors.muted ? colors.parchmentDim : tone.color}>
          {t('streak.flame.rank', { name: t(`streak.flame.tiers.${flameTierFor(status.days).id}`) })}
        </AppText>
      ) : null}
      <View style={[styles.statePill, { borderColor: tone.color }]}>
        <AppText variant="label" color={tone.color === colors.muted ? colors.parchmentDim : tone.color}>
          {t(`streak.pill.${status.state}`)}
        </AppText>
      </View>
      <AppText variant="body" style={styles.center}>
        {status.state === 'atRisk'
          ? t('streak.atRiskBody', { hours: status.hoursLeft, minutes: status.minutesLeft })
          : t(`streak.body.${status.state}`)}
      </AppText>
      {status.state !== 'secured' ? (
        <Button
          label={status.state === 'broken' ? t('streak.restartCta') : t('streak.secureCta')}
          onPress={() => router.push('/quests?filter=today')}
        />
      ) : null}
      {streakState && streakState.currentStreak > 0 ? (
        <Button
          label={t('recap.open')}
          tone="secondary"
          onPress={() => {
            const recap = buildStreakRecap(streakState, streakState.currentStreak, false);
            if (recap) showRecap(recap);
          }}
        />
      ) : null}
    </Panel>
  );

  const week = (
    <Panel>
      <SectionHeader title={t('streak.thisWeek')} />
      <View style={styles.week}>
        {status.week.map((day, i) => (
          <View key={day.dateKey} style={styles.day} accessible accessibilityLabel={`${t(`streak.weekday.${WEEKDAYS[i] ?? 'mon'}`)}: ${day.active ? t('streak.dayDone') : t('streak.dayMissed')}`}>
            <View
              style={[
                styles.dayMark,
                day.active ? { backgroundColor: streakTone.secured.color, borderColor: streakTone.secured.color } : null,
                day.isToday && !day.active ? { borderColor: tone.color, borderStyle: 'dashed' } : null,
              ]}
            />
            <AppText variant="caption" color={day.isToday ? colors.ivory : undefined}>
              {t(`streak.weekday.${WEEKDAYS[i] ?? 'mon'}`)}
            </AppText>
          </View>
        ))}
      </View>
    </Panel>
  );

  const milestoneList = streakGiftsThrough(Math.max(100, status.nextMilestone ?? status.days));
  const milestones = (
    <Panel>
      <SectionHeader title={t('streak.milestones')} />
      <InlineFeedback message={claimError} tone="danger" />
      {milestoneList.map((gift, i) => {
        const mark = gift.days;
        const reached = status.days >= mark;
        const isNext = status.nextMilestone === mark;
        const from = milestoneList[i - 1]?.days ?? 0;
        const pending = gifts.filter((entry) => entry.milestoneDays === mark && entry.claimedAt === null);
        return (
          <View key={mark} style={styles.milestone}>
            <View style={styles.rail}>
              <View style={[styles.node, reached ? { backgroundColor: streakTone.secured.color, borderColor: streakTone.secured.color } : isNext ? { borderColor: streakTone.secured.color } : null]}>
                <AppText variant="label" color={reached ? colors.ink : isNext ? colors.goldBright : colors.muted}>
                  {mark}
                </AppText>
              </View>
              {i < milestoneList.length - 1 ? <View style={[styles.railLine, reached ? { backgroundColor: streakTone.secured.color } : null]} /> : null}
            </View>
            <View style={styles.milestoneBody}>
              <AppText variant="heading" color={reached || isNext ? colors.ivory : colors.parchmentDim}>
                {t('streak.markTitle', { count: mark })}
              </AppText>
              <View style={styles.giftRow}>
                <RarityLabel rarity={gift.minRarity} />
                <AppText variant="caption">{t('streak.giftDraws', { count: gift.gachaRolls })}</AppText>
              </View>
              {isNext ? (
                <View style={styles.nextBar}>
                  <ProgressBar value={status.days - from} max={mark - from} />
                  <AppText variant="caption">{t('streak.daysLeft', { count: mark - status.days })}</AppText>
                </View>
              ) : null}
              {pending.map((entry) => (
                <Button
                  key={entry.id}
                  label={t('streakCore.claimGift')}
                  tone="secondary"
                  disabled={busy}
                  onPress={() => void openGift(entry.id, mark)}
                />
              ))}
            </View>
          </View>
        );
      })}
      <AppText variant="caption">{t('streakCore.giftDelivery')}</AppText>
    </Panel>
  );

  const doubleStreak = (
    <Panel>
      <SectionHeader title={t('gacha.stats.doubleStreak')} />
      <View style={styles.meterHead}>
        <AppText variant="body">{t('streak.doubleChance')}</AppText>
        <AppText variant="heading" color={status.doubleStreakChance > 0 ? colors.goldBright : colors.muted}>
          {t('inventory.ofCap', { value: status.doubleStreakChance, cap: GACHA_STAT_CAP.doubleStreak })}
        </AppText>
      </View>
      <ProgressBar value={status.doubleStreakChance} max={GACHA_STAT_CAP.doubleStreak} />
      <AppText variant="caption">{t('streak.doubleBody')}</AppText>
      <Button label={t('inventory.title')} tone="secondary" onPress={() => router.push('/inventory')} />
    </Panel>
  );

  return (
    <Screen>
      <BackHeader eyebrow={t('home.title')} title={t('streak.title')} subtitle={t('streak.subtitle')} fallback="/" />
      <ResponsiveColumns
        main={
          <>
            {hero}
            {week}
            <FlameRanks days={status.days} />
            {milestones}
          </>
        }
        aside={
          <>
            <StreakRecoveryPanel offer={status.recovery} />
            {doubleStreak}
          </>
        }
      />
    </Screen>
  );
}

const stylesByTheme = createThemedStyles(({ radius, colors }) => StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  bigCount: {
    fontSize: 64,
    lineHeight: 72,
  },
  center: {
    textAlign: 'center',
  },
  statePill: {
    borderWidth: 1,
    borderRadius: radius.xs,
    backgroundColor: colors.highlightSurface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  day: {
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  dayMark: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    transform: [{ rotate: '45deg' }],
    marginVertical: spacing.xs,
  },
  milestone: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rail: {
    alignItems: 'center',
    width: 40,
  },
  node: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  railLine: {
    flex: 1,
    width: 2,
    minHeight: spacing.lg,
    backgroundColor: colors.line,
  },
  milestoneBody: {
    flex: 1,
    gap: spacing.xs,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  giftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  nextBar: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  meterHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
}));
