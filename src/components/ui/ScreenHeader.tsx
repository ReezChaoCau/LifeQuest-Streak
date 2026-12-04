import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';
import { useLayoutMode } from '@/layout/useLayoutMode';

interface ScreenHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function ScreenHeader({ eyebrow, title, subtitle }: ScreenHeaderProps) {
  const { id } = useGameTheme();
  const styles = stylesByTheme[id];
  const { isMobile } = useLayoutMode();
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{eyebrow}</AppText>
      <AppText variant="title" style={[styles.title, isMobile ? styles.mobileTitle : null]}>
        {title}
      </AppText>
      {subtitle ? <AppText variant="subtitle">{subtitle}</AppText> : null}
      <View style={styles.rule} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {id === 'arcade' ? <><View style={styles.ruleCoral} /><View style={styles.ruleLilac} /></> : null}
      </View>
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ id, colors }) => StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  title: {
    flexShrink: 1,
  },
  mobileTitle: {
    fontSize: id === 'arcade' ? 36 : 26,
    lineHeight: id === 'arcade' ? 40 : 34,
  },
  rule: {
    marginTop: spacing.sm,
    height: id === 'arcade' ? 4 : 1,
    backgroundColor: id === 'arcade' ? colors.track : colors.line,
    flexDirection: 'row',
  },
  ruleCoral: {
    width: 20,
    backgroundColor: colors.highlight,
  },
  ruleLilac: {
    width: 40,
    backgroundColor: colors.accent,
  },
}));
