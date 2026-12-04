import type { TextStyle } from 'react-native';

import { fontsByTheme } from '@/theme/fonts';
import { palettes, type ThemeId } from '@/theme/tokens';

export function createTextVariants(id: ThemeId) {
  const fonts = fontsByTheme[id];
  const colors = palettes[id];
  const titleMetrics = {
    classic: { fontSize: 26, lineHeight: 34, letterSpacing: 0.15 },
    light: { fontSize: 30, lineHeight: 39, letterSpacing: -0.8 },
    arcade: { fontSize: 42, lineHeight: 44, letterSpacing: 0.5 },
  }[id];
  const displayMetrics = {
    classic: { fontSize: 32, lineHeight: 40, letterSpacing: 0.2 },
    light: { fontSize: 38, lineHeight: 48, letterSpacing: -1.2 },
    arcade: { fontSize: 48, lineHeight: 50, letterSpacing: 0.5 },
  }[id];
  return {
    display: {
      fontFamily: fonts.display,
      ...displayMetrics,
      color: colors.ivory,
    },
    title: {
      fontFamily: fonts.title,
      ...titleMetrics,
      color: colors.ivory,
    },
    heading: {
      fontFamily: fonts.heading,
      fontSize: 18,
      lineHeight: 24,
      color: colors.ivory,
      letterSpacing: 0.1,
    },
    stat: {
      fontFamily: fonts.display,
      fontSize: id === 'arcade' ? 28 : 22,
      lineHeight: id === 'arcade' ? 30 : 28,
      color: colors.ivory,
    },
    label: {
      fontFamily: fonts.label,
      fontSize: 11,
      lineHeight: 16,
      color: colors.gold,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 16,
      lineHeight: 24,
      color: colors.parchment,
    },
    subtitle: {
      fontFamily: fonts.bodyItalic,
      fontSize: 16,
      lineHeight: 24,
      color: colors.parchmentDim,
    },
    caption: {
      fontFamily: fonts.caption,
      fontSize: 14,
      lineHeight: 20,
      color: colors.parchmentDim,
    },
  } as const satisfies Record<string, TextStyle>;
}

export type TextVariant = keyof ReturnType<typeof createTextVariants>;
