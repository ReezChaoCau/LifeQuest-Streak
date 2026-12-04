import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing } from '@/theme';
import { useLayoutMode } from '@/layout/useLayoutMode';

interface ScreenHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function ScreenHeader({ eyebrow, title, subtitle }: ScreenHeaderProps) {
  const { isMobile } = useLayoutMode();
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{eyebrow}</AppText>
      <AppText variant="title" style={[styles.title, isMobile ? styles.mobileTitle : null]}>
        {title}
      </AppText>
      {subtitle ? <AppText variant="subtitle">{subtitle}</AppText> : null}
      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  title: {
    flexShrink: 1,
  },
  mobileTitle: {
    fontSize: 26,
    lineHeight: 33,
    letterSpacing: -0.6,
  },
  rule: {
    marginTop: spacing.sm,
    height: 1,
    backgroundColor: colors.line,
  },
});
