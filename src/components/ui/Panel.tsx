import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { createThemedStyles, spacing, useGameTheme } from '@/theme';
import { useLayoutMode } from '@/layout/useLayoutMode';

interface PanelProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Panel({ children, style }: PanelProps) {
  const { id } = useGameTheme();
  const styles = stylesByTheme[id];
  const { isMobile } = useLayoutMode();
  return (
    <View style={[styles.panel, isMobile ? styles.mobilePanel : null, style]}>
      {id === 'classic' ? (
        <>
          <View pointerEvents="none" style={[styles.corner, styles.topLeft]} />
          <View pointerEvents="none" style={[styles.corner, styles.topRight]} />
          <View pointerEvents="none" style={[styles.corner, styles.bottomLeft]} />
          <View pointerEvents="none" style={[styles.corner, styles.bottomRight]} />
        </>
      ) : null}
      {children}
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ id, colors, radius }) => StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: id === 'classic' ? radius.xs : radius.sm,
    boxShadow: id === 'arcade' ? `3px 3px 0px ${colors.shadow}` : undefined,
    padding: id === 'classic' ? spacing.lg : spacing.xl,
    gap: spacing.md,
  },
  mobilePanel: {
    padding: spacing.lg,
  },
  corner: { position: 'absolute', width: 12, height: 12, borderColor: colors.gold },
  topLeft: { top: -1, left: -1, borderTopWidth: 1, borderLeftWidth: 1 },
  topRight: { top: -1, right: -1, borderTopWidth: 1, borderRightWidth: 1 },
  bottomLeft: { bottom: -1, left: -1, borderBottomWidth: 1, borderLeftWidth: 1 },
  bottomRight: { bottom: -1, right: -1, borderBottomWidth: 1, borderRightWidth: 1 },
}));
