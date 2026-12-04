import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { createThemedStyles, gameThemes, layout, spacing, THEME_IDS, useGameTheme, useThemePreference } from '@/theme';

export function ThemePicker() {
  const { t } = useTranslation();
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const setTheme = useThemePreference((state) => state.setTheme);
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.group}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('appearance.title')}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((open) => !open)}
        style={styles.trigger}
      >
        <Ionicons name="color-palette-outline" size={20} color={colors.gold} />
        <View style={styles.copy}>
          <AppText variant="heading">{t('appearance.title')}</AppText>
          <AppText variant="caption">{t(`appearance.themes.${id}`)}</AppText>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.gold} />
      </Pressable>
      {expanded ? THEME_IDS.map((option) => {
        const preview = gameThemes[option];
        const selected = id === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => setTheme(option)}
            style={[styles.option, selected && styles.selected]}
          >
            <View style={styles.swatches} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {[preview.colors.background, preview.colors.gold, preview.colors.highlight].map((color) => (
                <View key={color} style={[styles.swatch, { backgroundColor: color }]} />
              ))}
            </View>
            <AppText style={styles.copy}>{t(`appearance.themes.${option}`)}</AppText>
            {selected ? <Ionicons name="checkmark" color={colors.gold} size={20} /> : null}
          </Pressable>
        );
      }) : null}
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  group: { gap: spacing.sm },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.touchTarget,
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  copy: { flex: 1, minWidth: 0 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xs,
  },
  selected: { borderColor: colors.gold, backgroundColor: colors.surfaceMuted },
  swatches: { flexDirection: 'row', gap: 2 },
  swatch: { width: 12, height: 16, borderWidth: 1, borderColor: colors.lineStrong },
}));
