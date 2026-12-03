import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { RarityLabel } from '@/components/items/RarityLabel';
import { BackHeader } from '@/components/layout/BackHeader';
import { ResponsiveColumns } from '@/components/layout/ResponsiveColumns';
import { AppText, Button, Panel, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { GACHA_STAT_CAP } from '@/domain/rules';
import { STREAK_TONE, StreakFlame } from '@/features/streak/StreakFlame';
import { MILESTONE_GIFT, STREAK_MILESTONES, giftPreviewItem, useStreakStatus } from '@/features/streak/streakStatus';
import { useRevealStore } from '@/stores/revealStore';
import { colors, radius, spacing } from '@/theme';

const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function StreakScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const status = useStreakStatus();
  const showReveal = useRevealStore((state) => state.show);
  const tone = STREAK_TONE[status.state];

  const hero = (
    <Panel style={[styles.hero, { borderColor: status.state === 'atRisk' ? tone.color : colors.lineStrong }]}>
      <StreakFlame state={status.state} size={72} />
      <AppText variant="display" style={styles.bigCount} color={status.days > 0 ? colors.ivory : colors.muted}>
        {status.days}
      </AppText>
      <AppText variant="heading" style={styles.center}>
        {t('streak.daysUnitLong', { count: status.days })}
      </AppText>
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
                day.active ? { backgroundColor: STREAK_TONE.secured.color, borderColor: STREAK_TONE.secured.color } : null,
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

  const milestones = (
    <Panel>
      <SectionHeader title={t('streak.milestones')} />
      {STREAK_MILESTONES.map((mark, i) => {
        const gift = MILESTONE_GIFT[mark];
        const reached = status.days >= mark;
        const isNext = status.nextMilestone === mark;
        const from = i === 0 ? 0 : STREAK_MILESTONES[i - 1]!;
        return (
          <View key={mark} style={styles.milestone}>
            <View style={styles.rail}>
              <View style={[styles.node, reached ? { backgroundColor: STREAK_TONE.secured.color, borderColor: STREAK_TONE.secured.color } : isNext ? { borderColor: STREAK_TONE.secured.color } : null]}>
                <AppText variant="label" color={reached ? colors.ink : isNext ? colors.goldBright : colors.muted}>
                  {mark}
                </AppText>
              </View>
              {i < STREAK_MILESTONES.length - 1 ? <View style={[styles.railLine, reached ? { backgroundColor: STREAK_TONE.secured.color } : null]} /> : null}
            </View>
            <View style={styles.milestoneBody}>
              <AppText variant="heading" color={reached || isNext ? colors.ivory : colors.parchmentDim}>
                {t('streak.markTitle', { count: mark })}
              </AppText>
              <View style={styles.giftRow}>
                <RarityLabel rarity={gift.rarity} />
                <AppText variant="caption">{t('streak.giftDraws', { count: gift.draws })}</AppText>
              </View>
              {isNext ? (
                <View style={styles.nextBar}>
                  <ProgressBar value={status.days - from} max={mark - from} />
                  <AppText variant="caption">{t('streak.daysLeft', { count: mark - status.days })}</AppText>
                </View>
              ) : null}
              {reached ? (
                <Button
                  label={t('streak.previewGift')}
                  tone="secondary"
                  onPress={() =>
                    showReveal({
                      kind: 'gift',
                      itemId: giftPreviewItem(gift.rarity),
                      rarity: gift.rarity,
                      stat: 'doubleStreak',
                      percent: Math.min(GACHA_STAT_CAP.doubleStreak, 3 * (i + 1)),
                      bonusDraws: gift.draws,
                      milestoneDays: mark,
                      preview: true,
                    })
                  }
                />
              ) : null}
            </View>
          </View>
        );
      })}
      <AppText variant="caption">{t('streak.giftNote')}</AppText>
    </Panel>
  );

  const recovery = (
    <Panel style={status.state === 'broken' ? { borderColor: streakBorder } : undefined}>
      <SectionHeader title={t('streak.recoveryTitle')} />
      <AppText variant="body">{t('streak.recoveryBody')}</AppText>
      <View style={styles.recoveryOptions}>
        <View style={styles.option}>
          <AppText variant="heading">{t('streak.recoveryQuests')}</AppText>
          <AppText variant="caption">{t('streak.recoveryQuestsBody')}</AppText>
        </View>
        <View style={styles.option}>
          <AppText variant="heading">{t('streak.recoveryAd')}</AppText>
          <AppText variant="caption">{t('streak.recoveryAdBody')}</AppText>
        </View>
      </View>
      <Button label={t('streak.recoverCta')} disabled={!status.coreReady || status.state !== 'broken'} onPress={() => undefined} />
      <AppText variant="caption">{status.coreReady ? t('streak.recoveryOnlyBroken') : t('streak.recoveryPending')}</AppText>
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
            {milestones}
          </>
        }
        aside={
          <>
            {recovery}
            {doubleStreak}
          </>
        }
      />
    </Screen>
  );
}

const streakBorder = STREAK_TONE.atRisk.color;

const styles = StyleSheet.create({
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
  recoveryOptions: {
    gap: spacing.md,
  },
  option: {
    gap: spacing.xs,
    borderLeftWidth: 2,
    borderLeftColor: colors.lineStrong,
    paddingLeft: spacing.md,
  },
  meterHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
});
