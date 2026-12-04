import { usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Sidebar } from '@/components/navigation/Sidebar';
import { RewardNotice } from '@/components/quests/RewardNotice';
import { WebStreakReminder } from '@/features/streak/WebStreakReminder';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { createThemedStyles, useGameTheme } from '@/theme';

export function AppShell({ children }: { children: ReactNode }) {
  const { id } = useGameTheme();
  const styles = stylesByTheme[id];
  const { isMobile } = useLayoutMode();
  const pathname = usePathname();
  const showSidebar =
    !isMobile && !pathname.startsWith('/onboarding') && !pathname.startsWith('/auth');

  return (
    <View style={styles.root}>
      {showSidebar ? <Sidebar /> : null}
      <View style={styles.content}>
        {Platform.OS === 'web' && !pathname.startsWith('/onboarding') ? <WebStreakReminder /> : null}
        {children}
      </View>
      <RewardNotice />
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
}));
