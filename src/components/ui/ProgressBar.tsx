import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { createThemedStyles, motion, useGameTheme } from '@/theme';

interface ProgressBarProps {
  value: number;
  max: number;
  fill?: string;
}

export function ProgressBar({ value, max, fill }: ProgressBarProps) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const ratio = max <= 0 ? 0 : Math.min(1, Math.max(0, value / max));
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = reducedMotion ? ratio : withTiming(ratio, { duration: motion.progress });
  }, [progress, ratio, reducedMotion]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: value }}
      style={styles.track}
    >
      <Animated.View style={[styles.fill, { backgroundColor: fill ?? colors.gold }, fillStyle]} />
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  track: {
    height: 8,
    backgroundColor: colors.track,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
}));
