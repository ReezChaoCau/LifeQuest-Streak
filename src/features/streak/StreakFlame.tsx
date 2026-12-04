import { Ionicons } from '@expo/vector-icons';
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

import type { StreakState } from '@/features/streak/streakStatus';
import { useGameTheme } from '@/theme';

/** Lit when today is secured, guttering while at risk, an outline once it has gone out. */
export function StreakFlame({ state, size = 56, dayRemaining = 1 }: { state: StreakState; size?: number; dayRemaining?: number }) {
  const { streakTone } = useGameTheme();
  const reducedMotion = useReducedMotion();
  const flicker = useSharedValue(1);
  const tone = streakTone[state];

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
  const flameSize = state === 'atRisk' ? Math.round(size * (0.52 + 0.48 * dayRemaining)) : size;
  const lit = state === 'secured' || state === 'atRisk';

  return (
    <View style={[styles.wrap, { width: size * 1.5, height: size * 1.5, borderRadius: size * 0.75, backgroundColor: tone.glow }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={style}>
        <Ionicons name={lit ? 'flame' : 'flame-outline'} size={flameSize} color={tone.color} />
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
