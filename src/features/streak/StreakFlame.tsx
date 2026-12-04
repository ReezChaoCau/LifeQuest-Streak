import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { FlameArt, type FlameDetail } from '@/features/streak/FlameArt';
import { flameTierFor } from '@/features/streak/flameTiers';
import type { StreakState } from '@/features/streak/streakStatus';
import { useGameTheme } from '@/theme';

interface StreakFlameProps {
  state: StreakState;
  /** The current streak, which picks the flame rank. */
  days: number;
  size?: number;
  dayRemaining?: number;
  detail?: FlameDetail;
}

/**
 * The flame of the current rank: lit when today is secured, guttering and
 * burning down while at risk, an outline once it has gone out.
 */
export function StreakFlame({ state, days, size = 56, dayRemaining = 1, detail = 'full' }: StreakFlameProps) {
  const { streakTone } = useGameTheme();
  const reducedMotion = useReducedMotion();
  const flicker = useSharedValue(1);
  const lit = state === 'secured' || state === 'atRisk';

  useEffect(() => {
    if (state !== 'atRisk' || reducedMotion) {
      cancelAnimation(flicker);
      flicker.value = 1;
      return;
    }
    flicker.value = withRepeat(
      withSequence(withTiming(0.45, { duration: 900 }), withTiming(1, { duration: 700 }), withTiming(0.7, { duration: 400 }), withTiming(1, { duration: 500 })),
      -1,
    );
    return () => cancelAnimation(flicker);
  }, [flicker, reducedMotion, state]);

  const style = useAnimatedStyle(() => ({ opacity: flicker.value }));
  const box = size * 1.5;
  const shrink = state === 'atRisk' ? 0.52 + 0.48 * dayRemaining : 1;

  return (
    <View style={[styles.wrap, { width: box, height: box }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={style}>
        <FlameArt
          tier={flameTierFor(days)}
          height={box}
          detail={detail}
          shrink={shrink}
          outline={lit ? undefined : streakTone[state].color}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
