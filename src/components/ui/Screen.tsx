import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LevelUpBanner } from '@/components/character/LevelUpBanner';
import { SkillUnlockBanner } from '@/components/character/SkillUnlockBanner';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { createThemedStyles, layout, spacing, useGameTheme } from '@/theme';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  width?: 'page' | 'form';
  footer?: ReactNode;
}

export function Screen({ children, scroll = true, width = 'page', footer }: ScreenProps) {
  const { id } = useGameTheme();
  const styles = stylesByTheme[id];
  const { mode } = useLayoutMode();
  const maxWidth =
    width === 'form'
      ? layout.formMaxWidth
      : mode === 'desktop'
        ? layout.contentMaxWidth
        : mode === 'tablet'
          ? layout.tabletMaxWidth
          : undefined;
  const content = (
    <View style={[styles.content, maxWidth ? { maxWidth } : null, mode === 'mobile' ? styles.mobilePad : null]}>
      <LevelUpBanner />
      <SkillUnlockBanner />
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
      {footer ? <SafeAreaView edges={['bottom']} style={styles.footer}>{footer}</SafeAreaView> : null}
    </SafeAreaView>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.lineStrong,
  },
  mobilePad: {
    paddingHorizontal: spacing.lg,
  },
}));
