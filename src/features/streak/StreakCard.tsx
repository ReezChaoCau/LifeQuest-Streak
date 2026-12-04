import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ProgressBar } from '@/components/ui';
import { STREAK_MILESTONE_GIFTS } from '@/domain/catalog/streakGifts';
import { StreakFlame } from '@/features/streak/StreakFlame';
import { useStreakStatus } from '@/features/streak/streakStatus';
import { createThemedStyles, motion, spacing, useGameTheme } from '@/theme';

/** Home's streak summary: how long, whether today is safe, and what the next milestone gives. */
export function StreakCard() {
  const { id, streakTone, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const status = useStreakStatus();
  const tone = streakTone[status.state];
  const next = status.nextMilestone;
  const gift = STREAK_MILESTONE_GIFTS.find((entry) => entry.days === next);
  const stateLine =
    status.state === 'atRisk'
      ? t('streak.atRiskLine', { hours: status.hoursLeft, minutes: status.minutesLeft })
      : t(`streak.state.${status.state}`);

  // The card and its call to action are sibling buttons: a button inside a button is invalid on web
  // and lets one tap trigger both.
  return (
    <View style={[styles.card, { borderColor: status.state === 'atRisk' ? tone.color : colors.lineStrong }]}>
      <View style={[styles.edge, { backgroundColor: tone.color }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('streak.daysCount', { count: status.days })}. ${stateLine}`}
        accessibilityHint={t('streak.openHint')}
        onPress={() => router.push('/streak')}
        style={({ pressed }) => [styles.summary, pressed ? styles.pressed : null]}
      >
        <View style={styles.row}>
          <StreakFlame state={status.state} dayRemaining={status.dayRemaining} size={40} />
          <View style={styles.copy}>
            <View style={styles.countRow}>
              <AppText variant="display" color={status.days > 0 ? colors.ivory : colors.muted}>
                {status.days}
              </AppText>
              <AppText variant="heading">{t('streak.daysUnit', { count: status.days })}</AppText>
            </View>
            <AppText variant="caption" color={status.state === 'atRisk' ? tone.color : undefined}>
              {stateLine}
            </AppText>
          </View>
        </View>
  
        {next && gift ? (
          <View style={styles.next}>
            <ProgressBar value={status.days - status.previousMilestone} max={next - status.previousMilestone} fill={tone.color === colors.muted ? colors.gold : tone.color} />
            <AppText variant="caption">
              {t('streak.nextLine', { left: next - status.days, mark: next })}{' '}
              <AppText variant="caption" color={rarityColors[gift.minRarity].base}>
                {t('streak.giftTier', { rarity: t(`rewards.rarities.${gift.minRarity}`) })}
              </AppText>
            </AppText>
          </View>
        ) : null}
      </Pressable>

      {status.state === 'atRisk' || status.state === 'idle' || status.state === 'broken' ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/quests?filter=today')}
          style={({ pressed }) => [styles.cta, { borderColor: tone.color === colors.muted ? colors.goldDeep : tone.color }, pressed ? styles.pressed : null]}
        >
          <AppText variant="label" color={status.state === 'atRisk' ? tone.color : colors.gold}>
            {status.state === 'broken' ? t('streak.restartCta') : t('streak.secureCta')}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderRadius: radius.xs,
    padding: spacing.lg,
    gap: spacing.md,
    overflow: 'hidden',
  },
  edge: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 3,
  },
  summary: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  next: {
    gap: spacing.xs,
  },
  cta: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  pressed: {
    opacity: motion.pressOpacity,
  },
}));
