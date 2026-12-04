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
import { streakColors } from '@/theme';

export const STREAK_TONE: Record<StreakState, { color: string; glow: string }> = {
  secured: { color: streakColors.lit, glow: streakColors.litGlow },
  atRisk: { color: streakColors.risk, glow: streakColors.riskGlow },
  broken: { color: streakColors.out, glow: 'transparent' },
  idle: { color: streakColors.out, glow: 'transparent' },
};

/** Lit when today is secured, guttering while at risk, an outline once it has gone out. */
export function StreakFlame({ state, size = 56 }: { state: StreakState; size?: number }) {
  const reducedMotion = useReducedMotion();
  const flicker = useSharedValue(1);
  const tone = STREAK_TONE[state];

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
  const lit = state === 'secured' || state === 'atRisk';

  return (
    <View style={[styles.wrap, { width: size * 1.5, height: size * 1.5, borderRadius: size * 0.75, backgroundColor: tone.glow }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={style}>
        <Ionicons name={lit ? 'flame' : 'flame-outline'} size={size} color={tone.color} />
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
