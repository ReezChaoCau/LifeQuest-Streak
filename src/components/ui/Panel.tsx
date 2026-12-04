import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';
import { useLayoutMode } from '@/layout/useLayoutMode';

interface PanelProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Panel({ children, style }: PanelProps) {
  const { isMobile } = useLayoutMode();
  return (
    <View style={[styles.panel, isMobile ? styles.mobilePanel : null, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    boxShadow: `3px 3px 0px ${colors.arcadeShadow}`,
    padding: spacing.xl,
    gap: spacing.md,
  },
  mobilePanel: {
    padding: spacing.lg,
  },
});
