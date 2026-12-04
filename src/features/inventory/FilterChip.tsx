import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { createThemedStyles, layout, motion, spacing, useGameTheme } from '@/theme';

interface FilterChipProps {
  label: string;
  active: boolean;
  tone?: string;
  onPress: () => void;
}

export function FilterChip({ label, active, tone: customTone, onPress }: FilterChipProps) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const tone = customTone ?? colors.gold;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active ? { borderColor: tone, backgroundColor: colors.surface } : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.mark, { backgroundColor: active ? tone : 'transparent', borderColor: tone }]} />
      <AppText variant="caption" color={active ? colors.ivory : colors.parchmentDim}>
        {label}
      </AppText>
    </Pressable>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  chip: {
    minHeight: layout.touchTarget - 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xs,
  },
  mark: {
    width: 6,
    height: 6,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
  pressed: {
    opacity: motion.pressOpacity,
  },
}));
