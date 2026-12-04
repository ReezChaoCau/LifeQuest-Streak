import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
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
  type SharedValue,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { findCatalogItem } from '@/domain/catalog/items';
import { GACHA_ROLL_COST } from '@/domain/rules';
import { ITEM_RARITIES, type ItemRarity } from '@/domain/types';
import { formatGearEffect, formatStatBonuses } from '@/features/equipment/itemText';
import { performGacha } from '@/game/commands/gacha';
import { createId } from '@/lib/id';
import { usePlayerStore } from '@/stores/playerStore';
import { useRevealStore, type Reveal } from '@/stores/revealStore';
import { createThemedStyles, layout, spacing, useGameTheme } from '@/theme';

/** Stepped bands stand in for a gradient, which React Native has no primitive for. */
const WASH_BANDS = [
  { top: '0%', height: '24%', opacity: 1 },
  ...Array.from({ length: 9 }, (_, i) => ({ top: `${24 + i * 4}%`, height: '4%', opacity: 0.9 - i * 0.1 })),
] as const;

/** How loud the reveal gets. Every step up the rarity ladder adds to the one below it. */
interface TierFx {
  rays: number;
  rayLength: number;
  rings: number;
  sparks: number;
  /** Peak opacity of the full-screen flash. */
  flash: number;
  /** Screen shake in pixels. */
  shake: number;
  /** Slow rays that keep turning behind the card. */
  ambient: boolean;
  /** Light sweep across the card. */
  shimmer: boolean;
}

const TIER_FX: Record<ItemRarity, TierFx> = {
  common: { rays: 8, rayLength: 170, rings: 1, sparks: 6, flash: 0, shake: 0, ambient: false, shimmer: false },
  uncommon: { rays: 10, rayLength: 210, rings: 1, sparks: 12, flash: 0.12, shake: 0, ambient: false, shimmer: false },
  rare: { rays: 12, rayLength: 260, rings: 2, sparks: 18, flash: 0.3, shake: 4, ambient: false, shimmer: false },
  epic: { rays: 16, rayLength: 300, rings: 2, sparks: 26, flash: 0.5, shake: 8, ambient: true, shimmer: false },
  legendary: { rays: 20, rayLength: 360, rings: 3, sparks: 36, flash: 0.8, shake: 14, ambient: true, shimmer: true },
};
const QUIET_FX: TierFx = { rays: 8, rayLength: 150, rings: 1, sparks: 0, flash: 0, shake: 3, ambient: false, shimmer: false };

/** Each tier the seal climbs through before it breaks. */
const CHARGE_STEP_MS = 360;

type Phase = 'sealed' | 'charging' | 'open';

/** Deterministic scatter so sparks look random without re-rolling on every render. */
function noise(i: number, k: number) {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function decayingShake(amplitude: number) {
  return withSequence(...[1, -0.85, 0.65, -0.45, 0.25, -0.1, 0].map((k) => withTiming(amplitude * k, { duration: 55 })));
}

/** The one loud moment in the app: the seal climbs the tiers, breaks in the tier hue, then the item. */
export function RevealHost() {
  const reveal = useRevealStore((state) => state.reveal);
  const close = useRevealStore((state) => state.close);
  return (
    <Modal visible={reveal !== null} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      {reveal ? <RevealStage key={reveal.entryId ?? `${reveal.kind}:${reveal.itemId}:${reveal.percent}:${reveal.rarity}`} reveal={reveal} onClose={close} /> : null}
    </Modal>
  );
}

function RevealStage({ reveal, onClose }: { reveal: Reveal; onClose: () => void }) {
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const showReveal = useRevealStore((state) => state.show);
  const gold = usePlayerStore((state) => state.player?.gold ?? 0);
  const [rolling, setRolling] = useState(false);
  const [rollError, setRollError] = useState(false);
  const pendingRoll = useRef<string | null>(null);
  const reducedMotion = useReducedMotion();
  const destroyed = reveal.kind === 'destroyed';
  const fx = destroyed ? QUIET_FX : TIER_FX[reveal.rarity];
  const climb = destroyed ? 0 : ITEM_RARITIES.indexOf(reveal.rarity);
  const tone = destroyed ? colors.danger : rarityColors[reveal.rarity].base;
  const item = findCatalogItem(reveal.itemId);
  const name = item ? t(`items.${item.id}.name`) : t('character.unknownItem');

  const [phase, setPhase] = useState<Phase>(reducedMotion ? 'open' : 'sealed');
  const [step, setStep] = useState(0);
  const [shownPercent, setShownPercent] = useState(reducedMotion ? reveal.percent : 0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const frame = useRef<number | null>(null);
  const burstStarted = useRef(false);
  const chargeTone = destroyed || phase === 'sealed' ? colors.gold : rarityColors[ITEM_RARITIES[step] ?? reveal.rarity].base;
  const canRollAgain = reveal.kind === 'rolled' && !reveal.preview && !reveal.batch?.length;

  const rollAgain = async () => {
    if (rolling || (!pendingRoll.current && gold < GACHA_ROLL_COST)) return;
    pendingRoll.current ??= createId();
    setRolling(true);
    setRollError(false);
    try {
      const [result] = await performGacha(pendingRoll.current, { kind: 'roll', count: 1 });
      if (!result) throw new Error('The draw returned no item.');
      pendingRoll.current = null;
      showReveal({ ...result, kind: 'rolled' });
    } catch {
      // Keep the request ID: retry retrieves the same receipt if the draw already committed.
      setRollError(true);
    } finally {
      setRolling(false);
    }
  };

  const breathe = useSharedValue(1);
  const rattle = useSharedValue(0);
  const flash = useSharedValue(0);
  const shake = useSharedValue(0);
  const burst = useSharedValue(0);
  const sparks = useSharedValue(0);
  const card = useSharedValue(reducedMotion ? 1 : 0);
  const glyph = useSharedValue(reducedMotion ? 1 : 0);
  const label = useSharedValue(reducedMotion ? 1 : 0);
  const pulse = useSharedValue(0);
  const ambientIn = useSharedValue(0);
  const spin = useSharedValue(0);
  const shimmer = useSharedValue(0);

  useEffect(() => {
    const pending = timers.current;
    if (!reducedMotion) {
      breathe.value = withRepeat(withSequence(withTiming(1.06, { duration: 700 }), withTiming(1, { duration: 700 })), -1);
    }
    return () => {
      cancelAnimation(breathe);
      pending.forEach(clearTimeout);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [breathe, reducedMotion]);

  function later(fn: () => void, ms: number) {
    timers.current.push(setTimeout(fn, ms));
  }

  function shakeSeal(amplitude: number) {
    rattle.value = withRepeat(withSequence(withTiming(amplitude, { duration: 45 }), withTiming(-amplitude, { duration: 45 })), -1, true);
  }

  function countUp(delay: number) {
    later(() => {
      const start = Date.now();
      const tick = () => {
        const p = Math.min(1, (Date.now() - start) / 700);
        setShownPercent(Math.round(reveal.percent * (1 - (1 - p) ** 3)));
        frame.current = p < 1 ? requestAnimationFrame(tick) : null;
      };
      tick();
    }, delay);
  }

  function breakSeal() {
    if (burstStarted.current) return;
    burstStarted.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    cancelAnimation(breathe);
    cancelAnimation(rattle);
    setStep(climb);
    setPhase('open');

    const out = Easing.out(Easing.cubic);
    if (fx.flash > 0) flash.value = withSequence(withTiming(fx.flash, { duration: 90 }), withTiming(0, { duration: 560, easing: out }));
    if (fx.shake > 0) shake.value = decayingShake(fx.shake);
    burst.value = withSequence(withTiming(1, { duration: 700 + climb * 110, easing: out }), withTiming(1.2, { duration: 320 }));
    sparks.value = withTiming(1, { duration: 1000 + climb * 160, easing: out });

    const cardDelay = 150 + climb * 70;
    card.value = withDelay(cardDelay, withSpring(1, { damping: 15 - climb * 2, stiffness: 190 }));
    glyph.value = withDelay(cardDelay + 140, withSpring(1, { damping: 8, stiffness: 150 }));
    label.value = withDelay(cardDelay + 320, withSpring(1, { damping: 10, stiffness: 200 }));
    countUp(cardDelay + 360);

    if (climb >= 1) {
      pulse.value = withDelay(
        cardDelay + 500,
        withRepeat(withSequence(withTiming(1, { duration: 1100 }), withTiming(0, { duration: 1100 })), -1),
      );
    }
    if (fx.ambient) {
      ambientIn.value = withDelay(700, withTiming(1, { duration: 900 }));
      spin.value = withRepeat(withTiming(1, { duration: 16000, easing: Easing.linear }), -1);
    }
    if (fx.shimmer) {
      shimmer.value = withDelay(
        cardDelay + 700,
        withRepeat(withSequence(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.quad) }), withDelay(1500, withTiming(0, { duration: 0 }))), -1),
      );
    }
  }

  function onSealPress() {
    if (phase === 'charging') {
      breakSeal();
      return;
    }
    if (phase !== 'sealed') return;
    setPhase('charging');
    shakeSeal(1.5);
    for (let s = 1; s <= climb; s += 1) {
      later(() => {
        setStep(s);
        shakeSeal(1.5 + s * 1.6);
      }, s * CHARGE_STEP_MS);
    }
    later(breakSeal, (climb + 1) * CHARGE_STEP_MS);
  }

  const sealStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rattle.value }, { rotate: '45deg' }, { scale: breathe.value }],
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));
  const stageStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const raysStyle = useAnimatedStyle(() => ({
    opacity: burst.value <= 1 ? 1 - burst.value * 0.55 : Math.max(0, 0.45 - (burst.value - 1) * 2.25),
    transform: [{ scale: 0.3 + burst.value * 1.1 }, { rotate: `${burst.value * 24}deg` }],
  }));
  const ambientStyle = useAnimatedStyle(() => ({
    opacity: ambientIn.value * (0.16 + pulse.value * 0.08),
    transform: [{ rotate: `${spin.value * 360}deg` }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, card.value),
    transform: [{ translateY: (1 - card.value) * 24 }, { scale: 0.86 + card.value * 0.14 }],
  }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, card.value) * (0.45 + pulse.value * 0.55) }));
  const glyphStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, glyph.value * 2),
    transform: [{ scale: glyph.value }, { rotate: `${(1 - glyph.value) * -90}deg` }],
  }));
  const glyphHaloStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, glyph.value) * (0.5 + pulse.value * 0.5),
    transform: [{ scale: 0.85 + pulse.value * 0.3 }],
  }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, label.value),
    transform: [{ scale: (0.5 + label.value * 0.5) * (climb >= 3 ? 1.25 : 1) }],
  }));
  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmer.value > 0 && shimmer.value < 1 ? 1 : 0,
    transform: [{ translateX: -300 + shimmer.value * 600 }, { rotate: '18deg' }],
  }));

  const heading = reveal.preview
    ? t('reveal.preview')
    : reveal.kind === 'gift'
      ? t('reveal.giftTitle', { days: reveal.milestoneDays ?? 0 })
      : t(`reveal.${reveal.kind}Title`);
  const bonus = t('gacha.bonus', { stat: t(`gacha.stats.${reveal.stat}`), percent: shownPercent });
  const rays = (length: number) =>
    Array.from({ length: fx.rays }, (_, i) => (
      <View
        key={i}
        style={[styles.ray, { backgroundColor: tone, height: i % 2 === 0 ? length : length * 0.65, transform: [{ rotate: `${(360 / fx.rays) * i}deg` }] }]}
      />
    ));

  return (
    <View style={styles.scrim} accessibilityViewIsModal>
      {phase !== 'open' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('reveal.open')}
          onPress={onSealPress}
          style={styles.sealTap}
        >
          <View style={styles.sealBox}>
            {phase === 'charging' ? (
              <View
                pointerEvents="none"
                style={[styles.sealHalo, { boxShadow: `0 0 ${28 + step * 14}px ${8 + step * 4}px ${chargeTone}`, opacity: 0.35 + step * 0.15 }]}
              />
            ) : null}
            <Animated.View style={[styles.seal, { borderColor: chargeTone }, sealStyle]}>
              <View style={[styles.sealInner, phase === 'charging' ? { borderColor: chargeTone } : null]} />
            </Animated.View>
            <MaterialCommunityIcons
              name={reveal.kind === 'gift' ? 'treasure-chest' : 'seal'}
              size={34}
              color={phase === 'charging' ? chargeTone : colors.goldBright}
              style={styles.sealIcon}
            />
          </View>
          <AppText variant="heading" style={styles.center}>
            {reveal.kind === 'gift' ? t('reveal.giftSealed', { days: reveal.milestoneDays ?? 0 }) : t('reveal.sealed')}
          </AppText>
          {!destroyed ? (
            <View style={styles.chargePips} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {ITEM_RARITIES.map((rarity, i) => {
                const lit = phase === 'charging' && i <= step;
                return (
                  <View
                    key={rarity}
                    style={[
                      styles.chargePip,
                      { borderColor: lit ? rarityColors[rarity].base : colors.lineStrong, backgroundColor: lit ? rarityColors[rarity].base : 'transparent' },
                    ]}
                  />
                );
              })}
            </View>
          ) : null}
          <AppText variant="caption" style={styles.center}>
            {t('reveal.tapToOpen')}
          </AppText>
        </Pressable>
      ) : (
        <Animated.View style={[styles.stage, stageStyle]}>
          {!reducedMotion ? (
            <View pointerEvents="none" style={styles.burstLayer}>
              {fx.ambient ? <Animated.View style={[styles.rays, ambientStyle]}>{rays(fx.rayLength * 1.4)}</Animated.View> : null}
              <Animated.View style={[styles.rays, raysStyle]}>{rays(fx.rayLength)}</Animated.View>
              {Array.from({ length: fx.rings }, (_, i) => (
                <Ring key={i} index={i} progress={burst} color={tone} />
              ))}
              {Array.from({ length: fx.sparks }, (_, i) => (
                <Spark
                  key={i}
                  index={i}
                  total={fx.sparks}
                  progress={sparks}
                  reach={130 + climb * 35}
                  color={climb >= 3 && i % 3 === 0 ? colors.goldBright : tone}
                />
              ))}
            </View>
          ) : null}

          <Animated.View style={[styles.cardWrap, cardStyle]}>
            {climb >= 2 ? (
              <Animated.View
                pointerEvents="none"
                style={[styles.cardHalo, { boxShadow: `0 0 ${16 + climb * 10}px ${climb * 2}px ${tone}` }, haloStyle]}
              />
            ) : null}
            <View style={[styles.card, { borderColor: tone, borderWidth: climb >= 3 ? 2 : 1 }]}>
              {WASH_BANDS.map((band) => (
                <View
                  key={band.top}
                  style={[
                    styles.cardWash,
                    { top: band.top, height: band.height, opacity: band.opacity, backgroundColor: destroyed ? 'rgba(168, 75, 66, 0.14)' : rarityColors[reveal.rarity].glow },
                  ]}
                />
              ))}
              {fx.shimmer && !reducedMotion ? <Animated.View pointerEvents="none" style={[styles.shimmer, shimmerStyle]} /> : null}
              <View style={[styles.cardEdge, { backgroundColor: tone, height: 3 + climb }]} />
              <AppText variant="label" color={tone} style={styles.center}>
                {heading}
              </AppText>
              {item && !destroyed ? (
                <View style={styles.glyphBox}>
                  {climb >= 1 ? (
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.glyphHalo,
                        { backgroundColor: rarityColors[reveal.rarity].glow, boxShadow: `0 0 ${12 + climb * 8}px ${tone}` },
                        glyphHaloStyle,
                      ]}
                    />
                  ) : null}
                  <Animated.View style={glyphStyle}>
                    <ItemGlyph slot={item.slot} rarity={reveal.rarity} size={96 + climb * 6} />
                  </Animated.View>
                </View>
              ) : null}
              {destroyed ? <MaterialCommunityIcons name="fire-off" size={56} color={colors.danger} /> : null}
              <AppText variant="title" style={styles.center} accessibilityRole="header">
                {name}
              </AppText>
              {destroyed ? (
                <AppText variant="body" style={styles.center}>
                  {t('reveal.destroyedBody')}
                </AppText>
              ) : (
                <>
                  <Animated.View style={labelStyle}>
                    <RarityLabel rarity={reveal.rarity} pips />
                  </Animated.View>
                  <AppText variant="heading" color={colors.goldBright} style={styles.center}>
                    {bonus}
                  </AppText>
                  {reveal.secondary ? (
                    <AppText variant="caption" color={colors.goldBright} style={styles.center}>
                      {formatGearEffect(reveal.secondary, t)}
                    </AppText>
                  ) : null}
                  {item ? (
                    <AppText variant="caption" style={styles.center}>
                      {formatStatBonuses(item.statBonuses, t)}
                    </AppText>
                  ) : null}
                </>
              )}
              {reveal.bonusDraws ? (
                <AppText variant="body" color={colors.goldBright} style={styles.center}>
                  {t('reveal.bonusDraws', { count: reveal.bonusDraws })}
                </AppText>
              ) : null}
              {reveal.preview ? (
                <AppText variant="caption" style={styles.center}>
                  {t('reveal.previewNote')}
                </AppText>
              ) : null}
              {reveal.batch && reveal.batch.length > 1 ? (
                <View style={styles.batch}>
                  <AppText variant="label" style={styles.center}>
                    {t('reveal.batchTitle', { count: reveal.batch.length })}
                  </AppText>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.batchList}
                    {...(Platform.OS === 'web' ? {
                      onWheel: (event: WheelEvent) => {
                        const scroller = event.currentTarget as HTMLElement;
                        if (scroller.scrollWidth <= scroller.clientWidth || !event.deltaY) return;
                        scroller.scrollLeft += event.deltaY;
                        event.preventDefault();
                      },
                    } : {})}
                  >
                    {reveal.batch.map((copy) => {
                      const copyItem = findCatalogItem(copy.itemId);
                      if (!copyItem) return null;
                      return (
                        <Pressable
                          key={copy.entryId ?? `${copy.itemId}:${copy.rarity}:${copy.percent}`}
                          accessibilityRole="button"
                          accessibilityLabel={t('reveal.inspectBatch', { name: t(`items.${copy.itemId}.name`) })}
                          onPress={() => {
                            onClose();
                            router.push(copy.entryId ? { pathname: '/inventory', params: { entry: copy.entryId } } : '/inventory');
                          }}
                          style={styles.batchCard}
                        >
                          <ItemGlyph slot={copyItem.slot} rarity={copy.rarity} size={36} />
                          <AppText variant="label" numberOfLines={2} style={styles.batchName}>
                            {t(`items.${copy.itemId}.name`)}
                          </AppText>
                          <RarityLabel rarity={copy.rarity} />
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}
              <View style={styles.actions}>
                {canRollAgain ? (
                  <>
                    <Button
                      label={rollError ? t('gacha.retry') : t('reveal.rollAgain', { cost: GACHA_ROLL_COST })}
                      onPress={() => void rollAgain()}
                      disabled={rolling || (!pendingRoll.current && gold < GACHA_ROLL_COST)}
                      tone="secondary"
                    />
                    {rollError ? <AppText variant="caption" style={styles.center}>{t('gacha.retryHint')}</AppText> : null}
                    {!rollError && gold < GACHA_ROLL_COST ? <AppText variant="caption" style={styles.center}>{t('gachaScreen.short', { amount: GACHA_ROLL_COST - gold })}</AppText> : null}
                  </>
                ) : null}
                <Button label={t('reveal.done')} onPress={onClose} />
                {!destroyed && !reveal.preview ? (
                  <Button
                    label={t(reveal.entryId ? 'reveal.inspect' : 'reveal.viewInventory')}
                    tone="secondary"
                    onPress={() => {
                      onClose();
                      router.push(reveal.entryId ? { pathname: '/inventory', params: { entry: reveal.entryId } } : '/inventory');
                    }}
                  />
                ) : null}
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      )}
      {!reducedMotion ? <Animated.View pointerEvents="none" style={[styles.flash, { backgroundColor: tone }, flashStyle]} /> : null}
    </View>
  );
}

/** A shock ring. Later rings trail the first so the higher tiers ripple. */
function Ring({ index, progress, color }: { index: number; progress: SharedValue<number>; color: string }) {
  const style = useAnimatedStyle(() => {
    const p = Math.max(0, progress.value - index * 0.14);
    return { opacity: Math.max(0, 1 - p), transform: [{ scale: 0.4 + p * (2.2 + index * 0.5) }] };
  });
  return <Animated.View style={[sparkStyles.ring, { borderColor: color, borderWidth: 2 + index }, style]} />;
}

function Spark({ index, total, progress, reach, color }: { index: number; total: number; progress: SharedValue<number>; reach: number; color: string }) {
  const angle = (index / total) * Math.PI * 2 + noise(index, 1) * 0.6;
  const distance = reach * (0.5 + noise(index, 2) * 0.5);
  const size = 4 + Math.round(noise(index, 3) * 5);
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const travel = 1 - (1 - p) * (1 - p);
    return {
      opacity: p < 0.08 ? p / 0.08 : Math.max(0, 1 - (p - 0.08) / 0.92),
      transform: [
        { translateX: Math.cos(angle) * distance * travel },
        { translateY: Math.sin(angle) * distance * travel + p * p * 40 },
        { rotate: '45deg' },
        { scale: 1 - p * 0.6 },
      ],
    };
  });
  return <Animated.View style={[sparkStyles.spark, { width: size, height: size, backgroundColor: color }, style]} />;
}

const sparkStyles = StyleSheet.create({
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  spark: {
    position: 'absolute',
  },
});

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  flash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  center: {
    textAlign: 'center',
  },
  sealTap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xxl,
    minWidth: 240,
  },
  sealBox: {
    width: 170,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  sealHalo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  seal: {
    width: 120,
    height: 120,
    borderWidth: 1,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealInner: {
    width: 84,
    height: 84,
    borderWidth: 1,
    borderColor: colors.goldDeep,
  },
  sealIcon: {
    position: 'absolute',
  },
  chargePips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chargePip: {
    width: 9,
    height: 9,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  stage: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rays: {
    position: 'absolute',
    width: 2,
    height: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ray: {
    position: 'absolute',
    width: 2,
    opacity: 0.7,
  },
  cardWrap: {
    width: '100%',
  },
  cardHalo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.xs,
  },
  card: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    paddingTop: spacing.xl + spacing.sm,
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  cardWash: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  shimmer: {
    position: 'absolute',
    top: -80,
    bottom: -80,
    left: '50%',
    width: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  cardEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  glyphBox: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 130,
    minHeight: 120,
  },
  glyphHalo: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.sm,
    minHeight: layout.touchTarget,
  },
  batch: {
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  batchList: {
    gap: spacing.sm,
    paddingHorizontal: 1,
    paddingVertical: spacing.xs,
  },
  batchCard: {
    width: 128,
    minHeight: 126,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface,
    borderRadius: radius.xs,
  },
  batchName: {
    minHeight: 34,
    textAlign: 'center',
  },
}));
