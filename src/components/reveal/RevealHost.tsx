import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { ItemGlyph } from '@/components/items/ItemGlyph';
import { RarityLabel } from '@/components/items/RarityLabel';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { findCatalogItem } from '@/domain/catalog/items';
import { formatStatBonuses } from '@/features/equipment/itemText';
import { useRevealStore, type Reveal } from '@/stores/revealStore';
import { createThemedStyles, layout, spacing, useGameTheme } from '@/theme';

const RAYS = 12;
/** Stepped bands stand in for a gradient, which React Native has no primitive for. */
const WASH_BANDS = [
  { top: '0%', height: '24%', opacity: 1 },
  ...Array.from({ length: 9 }, (_, i) => ({ top: `${24 + i * 4}%`, height: '4%', opacity: 0.9 - i * 0.1 })),
] as const;

/** The one loud moment in the app: break the seal, light in the tier hue, then the item. */
export function RevealHost() {
  const reveal = useRevealStore((state) => state.reveal);
  const close = useRevealStore((state) => state.close);
  return (
    <Modal visible={reveal !== null} transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      {reveal ? <RevealStage key={`${reveal.kind}:${reveal.itemId}:${reveal.percent}:${reveal.rarity}`} reveal={reveal} onClose={close} /> : null}
    </Modal>
  );
}

function RevealStage({ reveal, onClose }: { reveal: Reveal; onClose: () => void }) {
  const { id, colors, rarityColors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [opened, setOpened] = useState(reducedMotion);
  const destroyed = reveal.kind === 'destroyed';
  const tone = destroyed ? colors.danger : rarityColors[reveal.rarity].base;
  const item = findCatalogItem(reveal.itemId);
  const name = item ? t(`items.${item.id}.name`) : t('character.unknownItem');
  const high = reveal.rarity === 'epic' || reveal.rarity === 'legendary';

  const breathe = useSharedValue(1);
  const seal = useSharedValue(1);
  const burst = useSharedValue(0);
  const card = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    breathe.value = withRepeat(withSequence(withTiming(1.06, { duration: 700 }), withTiming(1, { duration: 700 })), -1);
    return () => cancelAnimation(breathe);
  }, [breathe, reducedMotion]);

  function open() {
    if (opened) return;
    setOpened(true);
    cancelAnimation(breathe);
    const out = Easing.out(Easing.cubic);
    seal.value = withTiming(0, { duration: 220, easing: out });
    burst.value = withSequence(withTiming(1, { duration: high ? 900 : 640, easing: out }), withTiming(1.2, { duration: 300 }));
    card.value = withDelay(180, withTiming(1, { duration: 360, easing: out }));
  }

  const sealStyle = useAnimatedStyle(() => ({
    opacity: seal.value,
    transform: [{ rotate: '45deg' }, { scale: breathe.value * (1 + (1 - seal.value) * 0.6) }],
  }));
  const raysStyle = useAnimatedStyle(() => ({
    opacity: burst.value <= 1 ? 1 - burst.value * 0.55 : Math.max(0, 0.45 - (burst.value - 1) * 2.25),
    transform: [{ scale: 0.3 + burst.value * 1.1 }, { rotate: `${burst.value * 24}deg` }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - burst.value),
    transform: [{ scale: 0.4 + burst.value * 2.2 }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: card.value,
    transform: [{ translateY: (1 - card.value) * 18 }, { scale: 0.94 + card.value * 0.06 }],
  }));

  const heading = reveal.preview
    ? t('reveal.preview')
    : reveal.kind === 'gift'
      ? t('reveal.giftTitle', { days: reveal.milestoneDays ?? 0 })
      : t(`reveal.${reveal.kind}Title`);
  const bonus = t('gacha.bonus', { stat: t(`gacha.stats.${reveal.stat}`), percent: reveal.percent });

  return (
    <View style={styles.scrim} accessibilityViewIsModal>
      {!opened ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('reveal.open')}
          onPress={open}
          style={styles.sealTap}
        >
          <Animated.View style={[styles.seal, sealStyle]}>
            <View style={styles.sealInner} />
          </Animated.View>
          <MaterialCommunityIcons name={reveal.kind === 'gift' ? 'treasure-chest' : 'seal'} size={34} color={colors.goldBright} style={styles.sealIcon} />
          <AppText variant="heading" style={styles.center}>
            {reveal.kind === 'gift' ? t('reveal.giftSealed', { days: reveal.milestoneDays ?? 0 }) : t('reveal.sealed')}
          </AppText>
          <AppText variant="caption" style={styles.center}>
            {t('reveal.tapToOpen')}
          </AppText>
        </Pressable>
      ) : (
        <View style={styles.stage}>
          {!reducedMotion ? (
            <View pointerEvents="none" style={styles.burstLayer}>
              <Animated.View style={[styles.rays, raysStyle]}>
                {Array.from({ length: RAYS }, (_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.ray,
                      { backgroundColor: tone, height: i % 2 === 0 ? 260 : 170, transform: [{ rotate: `${(360 / RAYS) * i}deg` }] },
                    ]}
                  />
                ))}
              </Animated.View>
              <Animated.View style={[styles.ring, { borderColor: tone }, ringStyle]} />
            </View>
          ) : null}

          <Animated.View style={[styles.card, { borderColor: tone }, cardStyle]}>
            {WASH_BANDS.map((band) => (
              <View
                key={band.top}
                style={[
                  styles.cardWash,
                  { top: band.top, height: band.height, opacity: band.opacity, backgroundColor: destroyed ? 'rgba(168, 75, 66, 0.14)' : rarityColors[reveal.rarity].glow },
                ]}
              />
            ))}
            <View style={[styles.cardEdge, { backgroundColor: tone }]} />
            <AppText variant="label" color={tone} style={styles.center}>
              {heading}
            </AppText>
            {item && !destroyed ? <ItemGlyph slot={item.slot} rarity={reveal.rarity} size={96} /> : null}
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
                <RarityLabel rarity={reveal.rarity} pips />
                <AppText variant="heading" color={colors.goldBright} style={styles.center}>
                  {bonus}
                </AppText>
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
            <View style={styles.actions}>
              <Button label={t('reveal.done')} onPress={onClose} />
              {!destroyed && !reveal.preview ? (
                <Button
                  label={t('reveal.viewInventory')}
                  tone="secondary"
                  onPress={() => {
                    onClose();
                    router.push('/inventory');
                  }}
                />
              ) : null}
            </View>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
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
  seal: {
    width: 120,
    height: 120,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  sealInner: {
    width: 84,
    height: 84,
    borderWidth: 1,
    borderColor: colors.goldDeep,
  },
  sealIcon: {
    position: 'absolute',
    top: spacing.xxl + 43,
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
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
  },
  card: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    paddingTop: spacing.xl + spacing.sm,
    backgroundColor: colors.backgroundRaised,
    borderWidth: 1,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  cardWash: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  cardEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.sm,
    minHeight: layout.touchTarget,
  },
}));
