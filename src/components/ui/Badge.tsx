import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

interface BadgeProps {
  label: string;
  color?: string;
}

export function Badge({ label, color }: BadgeProps) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  return (
    <View style={styles.badge}>
      <AppText variant="label" color={color ?? colors.goldBright} numberOfLines={2} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderColor: colors.lineStrong,
    borderRadius: radius.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexShrink: 1,
  },
  label: {
    letterSpacing: 0.6,
    flexShrink: 1,
  },
}));
