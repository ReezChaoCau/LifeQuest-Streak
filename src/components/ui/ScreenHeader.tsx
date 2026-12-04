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
      <View style={styles.rule} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.ruleCoral} />
        <View style={styles.ruleLilac} />
      </View>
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
    fontSize: 36,
    lineHeight: 40,
  },
  rule: {
    marginTop: spacing.sm,
    height: 4,
    backgroundColor: colors.track,
    flexDirection: 'row',
  },
  ruleCoral: {
    width: 20,
    backgroundColor: colors.arcadeCoral,
  },
  ruleLilac: {
    width: 40,
    backgroundColor: colors.arcadeLilac,
  },
});
