import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ItemRarity } from '@/domain/types';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

interface RarityFrameProps {
  rarity?: ItemRarity;
  selected?: boolean;
  dashed?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Surface for an item. The top edge carries the tier hue; epic and legendary also glow.
 * An empty slot uses a dashed outline.
 */
export function RarityFrame({ rarity, selected = false, dashed = false, children, style }: RarityFrameProps) {
  const { id, rarityColors, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const tone = rarity ? rarityColors[rarity].base : colors.line;
  const glows = rarity === 'epic' || rarity === 'legendary';
  return (
    <View
      style={[
        styles.frame,
        {
          borderColor: selected ? tone : colors.line,
          borderStyle: dashed ? 'dashed' : 'solid',
          backgroundColor: rarity ? colors.surface : colors.surfaceMuted,
        },
        glows ? glowStyle(tone) : null,
        style,
      ]}
    >
      {rarity ? <View style={[styles.wash, { backgroundColor: rarityColors[rarity].glow }]} /> : null}
      {rarity ? <View style={[styles.edge, { backgroundColor: tone }]} /> : null}
      {children}
    </View>
  );
}

function glowStyle(tone: string): ViewStyle {
  if (Platform.OS === 'web') {
    return { boxShadow: `0 0 18px -6px ${tone}` } as ViewStyle;
  }
  return { shadowColor: tone, shadowOpacity: 0.45, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 4 };
}

const stylesByTheme = createThemedStyles(({ radius }) => StyleSheet.create({
  frame: {
    borderWidth: 1,
    borderRadius: radius.xs,
    padding: spacing.md,
    gap: spacing.sm,
    overflow: Platform.OS === 'web' ? 'visible' : 'hidden',
  },
  wash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.55,
  },
  edge: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    height: 2,
  },
}));
