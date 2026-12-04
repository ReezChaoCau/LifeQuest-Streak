import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { CharacterMark } from '@/components/character/CharacterMark';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText } from '@/components/ui/AppText';
import { InlineFeedback } from '@/components/ui/InlineFeedback';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { captureViewImage, saveImage, shareImage, type ShareImageResult } from '@/lib/shareImage';
import { useStreakRecapStore, type StreakRecap } from '@/stores/streakRecapStore';
import { GameThemeOverride, gameThemes, layout, spacing } from '@/theme';

/**
 * The recap is a fixed light poster over a dark scrim, the same under every app
 * theme, so the shared picture always looks the same.
 */
const recapTheme = gameThemes.light;
const { colors, fonts, radius } = recapTheme;
const streakColors = { lit: recapTheme.streakTone.secured.color };
const RARITY_COLOR = Object.fromEntries(
  Object.entries(recapTheme.rarityColors).map(([rarity, tone]) => [rarity, tone.base]),
) as Record<keyof typeof recapTheme.rarityColors, string>;
const RARITY_GLOW = Object.fromEntries(
  Object.entries(recapTheme.rarityColors).map(([rarity, tone]) => [rarity, tone.glow]),
) as Record<keyof typeof recapTheme.rarityColors, string>;

type PageId = 'streak' | 'level' | 'achievements' | 'gift' | 'summary';

/** Time a story page stays before moving on by itself. The last page waits. */
const PAGE_MS = 4500;
const RAYS = 14;

const PAGE_WASH: Record<Exclude<PageId, 'gift' | 'summary'>, string> = {
  streak: '#FFF3DD',
  level: '#E7EFFF',
  achievements: '#E4F4EC',
};

function pagesFor(recap: StreakRecap): PageId[] {
  return ['streak', 'level', 'achievements', ...(recap.gift ? (['gift'] as const) : []), 'summary'];
}

/**
 * The milestone recap: a short run of story pages over a dimmed screen, ending
 * on a card the player can share as a picture.
 */
export function StreakRecapHost() {
  const recap = useStreakRecapStore((state) => state.recap);
  const close = useStreakRecapStore((state) => state.close);
  return (
    <Modal visible={recap !== null} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      {recap ? (
        <GameThemeOverride themeId="light">
          <RecapStage key={`${recap.milestone}:${recap.streak}`} recap={recap} onClose={close} />
        </GameThemeOverride>
      ) : null}
    </Modal>
  );
}

function RecapStage({ recap, onClose }: { recap: StreakRecap; onClose: () => void }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const pages = pagesFor(recap);
  const [index, setIndex] = useState(0);
  const page = pages[index] ?? 'summary';
  const last = index === pages.length - 1;

  const next = () => setIndex((value) => Math.min(pages.length - 1, value + 1));
  const back = () => setIndex((value) => Math.max(0, value - 1));

  useEffect(() => {
    if (last) return;
    const timer = setTimeout(next, PAGE_MS);
    return () => clearTimeout(timer);
    // `next` only reads the setter; the timer restarts on each page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, last]);

  return (
    <View style={styles.scrim} accessibilityViewIsModal>
      <View style={styles.frame}>
        <View style={styles.chrome}>
          <View style={styles.segments} accessibilityLabel={t('recap.progress', { current: index + 1, total: pages.length })}>
            {pages.map((id, i) => (
              <Segment key={id} state={i < index ? 'done' : i === index ? (last ? 'done' : 'active') : 'todo'} animate={!reducedMotion} />
            ))}
          </View>
          <View style={styles.topRow}>
            <View style={styles.brand}>
              <Ionicons name="flame" size={18} color={streakColors.lit} />
              <AppText variant="label" color={colors.ink}>
                LifeQuest
              </AppText>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={t('recap.close')} onPress={onClose} hitSlop={12} style={styles.iconButton}>
              <Ionicons name="close" size={26} color={colors.ink} />
            </Pressable>
          </View>
        </View>

        <View style={styles.pageArea}>
          {page === 'summary' ? (
            <SummaryPage recap={recap} onClose={onClose} />
          ) : (
            <PageCard key={page} wash={page === 'gift' && recap.gift ? RARITY_GLOW[recap.gift.minRarity] : PAGE_WASH[page as keyof typeof PAGE_WASH]}>
              {page === 'streak' ? <StreakPage recap={recap} /> : null}
              {page === 'level' ? <LevelPage recap={recap} /> : null}
              {page === 'achievements' ? <AchievementsPage recap={recap} /> : null}
              {page === 'gift' ? <GiftPage recap={recap} /> : null}
            </PageCard>
          )}
          {/* Story taps: the left third goes back, the rest goes on. The summary page keeps its own buttons. */}
          {!last ? (
            <>
              <Pressable accessibilityRole="button" accessibilityLabel={t('recap.back')} onPress={back} style={[styles.tapZone, styles.tapBack]} />
              <Pressable accessibilityRole="button" accessibilityLabel={t('recap.next')} onPress={next} style={[styles.tapZone, styles.tapNext]} />
            </>
          ) : null}
        </View>

        {!last ? (
          <AppText variant="caption" color="rgba(255,255,255,0.78)" style={styles.center}>
            {t('recap.tapHint')}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

function Segment({ state, animate }: { state: 'done' | 'active' | 'todo'; animate: boolean }) {
  const fill = useSharedValue(state === 'done' ? 1 : 0);
  useEffect(() => {
    cancelAnimation(fill);
    if (state === 'active') {
      fill.value = 0;
      fill.value = animate ? withTiming(1, { duration: PAGE_MS, easing: Easing.linear }) : 1;
    } else {
      fill.value = state === 'done' ? 1 : 0;
    }
  }, [animate, fill, state]);
  const style = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  return (
    <View style={styles.segment}>
      <Animated.View style={[styles.segmentFill, style]} />
    </View>
  );
}

function PageCard({ wash, children }: { wash: string; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const enter = useSharedValue(reducedMotion ? 1 : 0);
  useEffect(() => {
    if (!reducedMotion) enter.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) });
  }, [enter, reducedMotion]);
  const style = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateX: (1 - enter.value) * 24 }],
  }));
  return (
    <Animated.View style={[styles.card, style]}>
      <View style={[styles.wash, { backgroundColor: wash }]} />
      <View style={[styles.blob, styles.blobTop, { backgroundColor: wash }]} />
      <View style={[styles.blob, styles.blobBottom, { backgroundColor: wash }]} />
      <View style={styles.cardBody}>{children}</View>
    </Animated.View>
  );
}

/** Counts up from 0 to `to` once, or shows `to` straight away under reduced motion. */
function useCountUp(to: number, durationMs = 900, delayMs = 250): number {
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(reducedMotion ? to : 0);
  useEffect(() => {
    if (reducedMotion || to <= 0) {
      setValue(to);
      return;
    }
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, Math.max(0, (now - start - delayMs) / durationMs));
      setValue(Math.round(to * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [delayMs, durationMs, reducedMotion, to]);
  return value;
}

function Kicker({ children }: { children: string }) {
  return (
    <View style={styles.kicker}>
      <AppText variant="label" color={colors.goldBright}>
        {children}
      </AppText>
    </View>
  );
}

function StreakPage({ recap }: { recap: StreakRecap }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const count = useCountUp(recap.streak);
  const pop = useSharedValue(reducedMotion ? 1 : 0);
  const burst = useSharedValue(0);
  const flicker = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) return;
    pop.value = withDelay(80, withSpring(1, { damping: 9, stiffness: 140 }));
    burst.value = withDelay(120, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }));
    flicker.value = withDelay(900, withRepeat(withSequence(withTiming(1.07, { duration: 600 }), withTiming(1, { duration: 600 })), -1));
    return () => cancelAnimation(flicker);
  }, [burst, flicker, pop, reducedMotion]);

  const flameStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value * flicker.value }] }));
  const raysStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 0.9 - burst.value * 0.55),
    transform: [{ scale: 0.4 + burst.value }, { rotate: `${burst.value * 30}deg` }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - burst.value),
    transform: [{ scale: 0.5 + burst.value * 2 }],
  }));

  return (
    <>
      <Kicker>{t('recap.streakKicker')}</Kicker>
      <View style={styles.flameStage}>
        {!reducedMotion ? (
          <View pointerEvents="none" style={styles.burstLayer}>
            <Animated.View style={[styles.rays, raysStyle]}>
              {Array.from({ length: RAYS }, (_, i) => (
                <View key={i} style={[styles.ray, { height: i % 2 === 0 ? 230 : 150, transform: [{ rotate: `${(360 / RAYS) * i}deg` }] }]} />
              ))}
            </Animated.View>
            <Animated.View style={[styles.ring, ringStyle]} />
          </View>
        ) : null}
        <Animated.View style={[styles.flameDisc, flameStyle]}>
          <Ionicons name="flame" size={84} color={streakColors.lit} />
        </Animated.View>
      </View>
      <AppText style={styles.hugeNumber} accessibilityLabel={t('streak.daysCount', { count: recap.streak })}>
        {count}
      </AppText>
      <AppText variant="title" style={styles.center}>
        {t('recap.streakUnit', { count: recap.streak })}
      </AppText>
      <AppText variant="body" style={styles.center}>
        {t('recap.streakBody', { count: recap.streak })}
      </AppText>
      {recap.doubled ? (
        <View style={styles.pill}>
          <AppText variant="label" color={streakColors.lit}>
            {t('recap.doubled', { milestone: recap.milestone })}
          </AppText>
        </View>
      ) : null}
    </>
  );
}

function LevelPage({ recap }: { recap: StreakRecap }) {
  const { t } = useTranslation();
  const level = useCountUp(recap.level, 700);
  const className = recap.classId ? t(`classes.${recap.classId}.name`) : t('character.unchosen');
  return (
    <>
      <Kicker>{t('recap.levelKicker')}</Kicker>
      <CharacterMark name={recap.name} avatarId={recap.avatarId} />
      <AppText variant="heading" style={styles.center}>
        {recap.name}
      </AppText>
      <AppText variant="caption" style={styles.center}>
        {className}
      </AppText>
      <View style={styles.levelBadge}>
        <AppText variant="label" color={colors.ink}>
          {t('recap.levelWord')}
        </AppText>
        <AppText style={styles.levelNumber}>{level}</AppText>
      </View>
      <View style={styles.barBlock}>
        <ProgressBar value={recap.experience} max={recap.experienceToNext} />
        <AppText variant="caption" style={styles.center}>
          {t('recap.levelBody', { current: recap.experience, max: recap.experienceToNext, next: recap.level + 1 })}
        </AppText>
      </View>
    </>
  );
}

function AchievementsPage({ recap }: { recap: StreakRecap }) {
  const { t } = useTranslation();
  const unlocked = useCountUp(recap.achievementsUnlocked, 800);
  const quests = useCountUp(recap.questsCompleted, 900, 500);
  const percent = recap.achievementsTotal === 0 ? 0 : Math.floor((recap.achievementsUnlocked * 100) / recap.achievementsTotal);
  return (
    <>
      <Kicker>{t('recap.achievementsKicker')}</Kicker>
      <View style={[styles.flameDisc, { backgroundColor: 'rgba(18, 102, 71, 0.12)' }]}>
        <Ionicons name="trophy" size={64} color={colors.sage} />
      </View>
      <View style={styles.fraction}>
        <AppText style={styles.hugeNumber}>{unlocked}</AppText>
        <AppText variant="title" color={colors.muted}>
          / {recap.achievementsTotal}
        </AppText>
      </View>
      <AppText variant="heading" style={styles.center}>
        {t('recap.achievementsUnit')}
      </AppText>
      <View style={styles.barBlock}>
        <ProgressBar value={recap.achievementsUnlocked} max={recap.achievementsTotal} fill={colors.sage} />
        <AppText variant="caption" style={styles.center}>
          {t('recap.achievementsBody', { percent })}
        </AppText>
      </View>
      <View style={styles.pill}>
        <Ionicons name="checkmark-done" size={16} color={colors.goldBright} />
        <AppText variant="label" color={colors.goldBright}>
          {t('recap.quests', { count: quests })}
        </AppText>
      </View>
    </>
  );
}

function GiftPage({ recap }: { recap: StreakRecap }) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const wiggle = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) return;
    wiggle.value = withDelay(
      300,
      withRepeat(withSequence(withTiming(-6, { duration: 90 }), withTiming(6, { duration: 90 }), withTiming(0, { duration: 90 }), withDelay(900, withTiming(0, { duration: 1 }))), -1),
    );
    return () => cancelAnimation(wiggle);
  }, [reducedMotion, wiggle]);
  const chestStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wiggle.value}deg` }] }));
  if (!recap.gift) return null;
  const tone = RARITY_COLOR[recap.gift.minRarity];
  return (
    <>
      <Kicker>{t('recap.giftKicker')}</Kicker>
      <Animated.View style={[styles.flameDisc, { borderColor: tone, borderWidth: 2 }, chestStyle]}>
        <MaterialCommunityIcons name="treasure-chest" size={72} color={tone} />
      </Animated.View>
      <AppText variant="title" style={styles.center}>
        {t('recap.giftTitle', { days: recap.gift.days })}
      </AppText>
      <View style={styles.giftRow}>
        <RarityLabel rarity={recap.gift.minRarity} pips />
        <AppText variant="caption">{t('streak.giftDraws', { count: recap.gift.gachaRolls })}</AppText>
      </View>
      <AppText variant="body" style={styles.center}>
        {t('recap.giftHint')}
      </AppText>
    </>
  );
}

function SummaryPage({ recap, onClose }: { recap: StreakRecap; onClose: () => void }) {
  const { t } = useTranslation();
  const shot = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; tone: 'success' | 'danger' } | null>(null);
  const fileName = `lifequest-${recap.streak}-day-recap.png`;

  const run = async (action: 'share' | 'save') => {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const uri = await captureViewImage(shot);
      const result: ShareImageResult =
        action === 'share'
          ? await shareImage(uri, { fileName, title: t('recap.shareTitle'), text: t('recap.shareText', { count: recap.streak }) })
          : await saveImage(uri, fileName);
      if (result === 'saved') setFeedback({ message: t('recap.saved'), tone: 'success' });
      if (result === 'unavailable') setFeedback({ message: t('recap.unavailable'), tone: 'danger' });
      if (result === 'denied') setFeedback({ message: t('recap.denied'), tone: 'danger' });
    } catch (error: unknown) {
      console.warn('The recap image could not be shared.', error);
      setFeedback({ message: t('recap.failed'), tone: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.summary}>
      <ShareCard recap={recap} innerRef={shot} />
      <View style={styles.summaryActions}>
        <InlineFeedback message={feedback?.message ?? null} tone={feedback?.tone ?? 'success'} />
        <View style={styles.shareRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('recap.save')}
            disabled={busy}
            onPress={() => void run('save')}
            style={({ pressed }) => [styles.roundButton, pressed || busy ? styles.pressed : null]}
          >
            <Ionicons name="download-outline" size={24} color={colors.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void run('share')}
            style={({ pressed }) => [styles.shareButton, pressed || busy ? styles.pressed : null]}
          >
            <Ionicons name="share-social" size={20} color={colors.goldBright} />
            <AppText variant="heading" color={colors.goldBright}>
              {t('recap.share')}
            </AppText>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.doneButton, pressed ? styles.pressed : null]}>
          <AppText variant="label" color={colors.ink}>
            {t('recap.done')}
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

/** The picture that is shared. Fixed width so every export has the same layout. */
function ShareCard({ recap, innerRef }: { recap: StreakRecap; innerRef: RefObject<ComponentRef<typeof View> | null> }) {
  const { t } = useTranslation();
  const className = recap.classId ? t(`classes.${recap.classId}.name`) : t('character.unchosen');
  return (
    <View ref={innerRef} collapsable={false} style={styles.poster}>
      <View style={styles.posterTop}>
        <View style={styles.posterHeader}>
          <View style={styles.brand}>
            <Ionicons name="flame" size={16} color={streakColors.lit} />
            <AppText variant="label" color={colors.ivory}>
              LifeQuest
            </AppText>
          </View>
          <View style={styles.posterTag}>
            <AppText variant="label" color={colors.ink}>
              {t('recap.cardTitle', { count: recap.milestone })}
            </AppText>
          </View>
        </View>

        <View style={styles.posterHero}>
          <View style={styles.posterBurst}>
            <Ionicons name="flame" size={40} color={streakColors.lit} />
            <AppText style={styles.posterNumber}>{recap.streak}</AppText>
            <AppText variant="label" color={colors.parchment}>
              {t('recap.cardStreak')}
            </AppText>
          </View>
          <View style={styles.posterWho}>
            <CharacterMark name={recap.name} avatarId={recap.avatarId} />
            <AppText variant="heading" numberOfLines={1}>
              {recap.name}
            </AppText>
            <AppText variant="caption" numberOfLines={1}>
              {className}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.posterBottom}>
        <View style={styles.posterGrid}>
          <PosterTile icon="star" tone={colors.gold} label={t('recap.cardLevel')} value={String(recap.level)} />
          <PosterTile icon="trophy" tone={colors.sage} label={t('recap.cardAchievements')} value={`${recap.achievementsUnlocked}/${recap.achievementsTotal}`} />
          <PosterTile icon="checkmark-done" tone={colors.goldDeep} label={t('recap.cardQuests')} value={String(recap.questsCompleted)} />
          <PosterTile icon="ribbon" tone={streakColors.lit} label={t('recap.cardBest')} value={String(recap.bestStreak)} />
        </View>

        <AppText variant="caption" color={colors.parchmentDim} style={styles.center}>
          {t('recap.cardFooter')}
        </AppText>
      </View>
    </View>
  );
}

function PosterTile({ icon, tone, label, value }: { icon: keyof typeof Ionicons.glyphMap; tone: string; label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <Ionicons name={icon} size={18} color={tone} />
      <AppText variant="stat" numberOfLines={1}>
        {value}
      </AppText>
      <AppText variant="caption" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const POSTER_WIDTH = 330;

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(8, 16, 32, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  frame: {
    width: '100%',
    maxWidth: 420,
    maxHeight: 820,
    flex: 1,
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  chrome: {
    gap: spacing.md,
  },
  segments: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  segmentFill: {
    height: '100%',
    backgroundColor: colors.ink,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageArea: {
    flex: 1,
  },
  tapZone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  tapBack: {
    left: 0,
    width: '30%',
  },
  tapNext: {
    right: 0,
    width: '70%',
  },
  center: {
    textAlign: 'center',
  },
  card: {
    flex: 1,
    borderRadius: radius.sm * 2,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  wash: {
    ...StyleSheet.absoluteFill,
    opacity: 0.9,
  },
  blob: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.9,
  },
  blobTop: {
    top: -120,
    right: -90,
  },
  blobBottom: {
    bottom: -140,
    left: -100,
  },
  cardBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  kicker: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    backgroundColor: colors.surface,
  },
  flameStage: {
    width: 200,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rays: {
    width: 2,
    height: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ray: {
    position: 'absolute',
    width: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(240, 160, 40, 0.55)',
  },
  ring: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 3,
    borderColor: streakColors.lit,
  },
  flameDisc: {
    width: 132,
    height: 132,
    borderRadius: 66,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  hugeNumber: {
    fontFamily: fonts.display,
    fontSize: 88,
    lineHeight: 96,
    letterSpacing: -3,
    color: colors.ivory,
    textAlign: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  levelBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: colors.gold,
    borderWidth: 6,
    borderColor: '#BBD0FF',
  },
  levelNumber: {
    fontFamily: fonts.display,
    fontSize: 64,
    lineHeight: 70,
    color: colors.ink,
  },
  barBlock: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  fraction: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  giftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  summary: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    zIndex: 1,
  },
  summaryActions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  shareRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  roundButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
  doneButton: {
    minHeight: layout.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poster: {
    width: POSTER_WIDTH,
    borderRadius: radius.sm * 2,
    backgroundColor: '#F4F8FF',
    overflow: 'hidden',
  },
  /* No absolutely placed decoration: the web capture does not clip it to the rounded card. */
  posterTop: {
    gap: spacing.lg,
    padding: spacing.xl,
    backgroundColor: '#FFE9C8',
  },
  posterBottom: {
    gap: spacing.md,
    padding: spacing.xl,
    paddingTop: spacing.lg,
    backgroundColor: '#E6EEFF',
  },
  posterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  posterTag: {
    backgroundColor: colors.ivory,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },
  posterHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  posterBurst: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: streakColors.lit,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterNumber: {
    fontFamily: fonts.display,
    fontSize: 44,
    lineHeight: 48,
    color: colors.ivory,
  },
  posterWho: {
    flex: 1,
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  posterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: (POSTER_WIDTH - spacing.xl * 2 - spacing.sm) / 2,
    padding: spacing.md,
    gap: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
