import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { createThemedStyles, layout, motion, spacing, useGameTheme } from '@/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'secondary';
  disabled?: boolean;
}

export function Button({ label, onPress, tone = 'primary', disabled = false }: ButtonProps) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const primary = tone === 'primary';
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => {
        if (disabled || reducedMotion) {
          return;
        }
        scale.value = withTiming(motion.pressScale, { duration: motion.instant });
      }}
      onPressOut={() => {
        if (disabled || reducedMotion) {
          return;
        }
        scale.value = withTiming(1, { duration: motion.instant });
      }}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.secondary,
        pressed && !disabled ? (primary ? styles.pressedPrimary : styles.pressedSecondary) : null,
        disabled ? styles.disabled : null,
      ]}
    >
      <Animated.View style={[styles.content, animated]}>
        <AppText
          variant="label"
          color={disabled ? colors.muted : primary ? colors.ink : colors.gold}
          style={styles.label}
        >
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const stylesByTheme = createThemedStyles(({ id, radius, colors }) => StyleSheet.create({
  base: {
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xs,
    borderWidth: id === 'arcade' ? 2 : 1,
  },
  content: {
    width: '100%',
    alignItems: 'center',
  },
  primary: {
    backgroundColor: colors.gold,
    borderColor: id === 'arcade' ? colors.goldBright : colors.gold,
    boxShadow: id === 'arcade' ? `2px 3px 0px ${colors.goldBright}` : undefined,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderColor: colors.goldDeep,
  },
  pressedPrimary: {
    backgroundColor: colors.goldBright,
    borderColor: colors.goldBright,
    boxShadow: 'none',
  },
  pressedSecondary: {
    backgroundColor: colors.surface,
  },
  disabled: {
    backgroundColor: colors.track,
    borderColor: colors.line,
    boxShadow: 'none',
  },
  label: {
    textAlign: 'center',
    textTransform: 'none',
    fontSize: 14,
    lineHeight: 20,
    flexShrink: 1,
  },
}));
