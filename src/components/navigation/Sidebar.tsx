import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { StreakFlame } from '@/features/streak/StreakFlame';
import { useStreakStatus } from '@/features/streak/streakStatus';
import { createThemedStyles, layout, spacing, useGameTheme } from '@/theme';

const ICONS = {
  home: { idle: 'home-outline', current: 'home' },
  book: { idle: 'book-outline', current: 'book' },
  map: { idle: 'map-outline', current: 'map' },
  shield: { idle: 'shield-outline', current: 'shield' },
  sparkles: { idle: 'sparkles-outline', current: 'sparkles' },
  hammer: { idle: 'hammer-outline', current: 'hammer' },
  diamond: { idle: 'diamond-outline', current: 'diamond' },
  flag: { idle: 'flag-outline', current: 'flag' },
} as const satisfies Record<string, { idle: keyof typeof Ionicons.glyphMap; current: keyof typeof Ionicons.glyphMap }>;

const DESTINATIONS = [
  { href: '/', label: 'navigation.home', icon: 'home' },
  { href: '/quests', label: 'navigation.quests', icon: 'book' },
  { href: '/campaign', label: 'navigation.campaign', icon: 'map' },
  { href: '/character', label: 'navigation.character', icon: 'shield' },
  { href: '/rewards', label: 'navigation.rewards', icon: 'diamond' },
  { href: '/gacha', label: 'gachaScreen.title', icon: 'sparkles' },
  { href: '/upgrade', label: 'workshop.title', icon: 'hammer' },
  { href: '/progress', label: 'navigation.progress', icon: 'flag' },
] as const;

function isCurrent(pathname: string, href: string): boolean {
  if (href === '/') {
    return pathname === '/' || pathname === '';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const status = useStreakStatus();
  const streakCurrent = isCurrent(pathname, '/streak');
  const streakLine = status.state === 'atRisk'
    ? t('streak.atRiskLine', { hours: status.hoursLeft, minutes: status.minutesLeft })
    : t(`streak.state.${status.state}`);
  const settingsCurrent = isCurrent(pathname, '/settings');

  return (
    <SafeAreaView edges={['top', 'left', 'bottom']} style={styles.safe}>
      <View style={styles.brand}>
        {id !== 'arcade' ? <AppText variant="label">{t('home.eyebrow')}</AppText> : null}
        <AppText
          variant={id === 'arcade' ? 'title' : 'heading'}
          color={id === 'arcade' ? colors.ink : colors.goldBright}
          style={styles.brandTitle}
        >
          LifeQuest
        </AppText>
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ selected: streakCurrent }}
        accessibilityLabel={`${t('streak.daysCount', { count: status.days })}. ${streakLine}`}
        onPress={() => router.push('/streak')}
        style={[styles.item, styles.streak, streakCurrent ? styles.itemCurrent : null]}>
        <StreakFlame state={status.state} days={status.days} size={24} dayRemaining={status.dayRemaining} detail="mini" />
        <View style={styles.streakText}>
          <AppText variant="heading">{t('streak.daysCount', { count: status.days })}</AppText>
          <AppText variant="caption">{streakLine}</AppText>
        </View>
      </Pressable>
      <ScrollView style={styles.navScroll} contentContainerStyle={styles.nav}>
        {DESTINATIONS.map((item) => {
          const current = isCurrent(pathname, item.href);
          const color = current ? colors.goldBright : colors.parchmentDim;
          return (
            <Pressable
              key={item.href}
              accessibilityRole="button"
              accessibilityState={{ selected: current }}
              accessibilityLabel={t(item.label)}
              onPress={() => {
                router.push(item.href);
              }}
              style={({ pressed }) => [styles.item, current ? styles.itemCurrent : null, pressed ? styles.itemPressed : null]}
            >
              <Ionicons
                name={current ? ICONS[item.icon].current : ICONS[item.icon].idle}
                size={18}
                color={color}
              />
              <AppText variant="heading" color={color} style={styles.itemLabel}>
                {t(item.label)}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: settingsCurrent }}
        accessibilityLabel={t('navigation.settings')}
        onPress={() => {
          router.push('/settings');
        }}
        style={({ pressed }) => [
          styles.item,
          settingsCurrent ? styles.itemCurrent : null,
          pressed ? styles.itemPressed : null,
        ]}
      >
        <Ionicons
          name={settingsCurrent ? 'settings' : 'settings-outline'}
          size={18}
          color={settingsCurrent ? colors.goldBright : colors.parchmentDim}
        />
        <AppText
          variant="heading"
          color={settingsCurrent ? colors.goldBright : colors.parchmentDim}
          style={styles.itemLabel}
        >
          {t('navigation.settings')}
        </AppText>
      </Pressable>
    </SafeAreaView>
  );
}

const stylesByTheme = createThemedStyles(({ id, colors, radius }) => StyleSheet.create({
  safe: {
    width: layout.sidebarWidth,
    backgroundColor: colors.backgroundRaised,
    borderRightWidth: 1,
    borderRightColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  brand: id === 'arcade' ? {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: colors.goldBright,
    borderColor: colors.goldBright,
    borderWidth: 2,
    borderRadius: radius.xs,
    boxShadow: `3px 3px 0px ${colors.highlight}`,
  } : {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginBottom: spacing.md,
  },
  brandTitle: id === 'arcade' ? {
    fontSize: 36,
    lineHeight: 38,
  } : { letterSpacing: 0.8 },
  streak: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.line,
    marginBottom: spacing.sm,
    paddingVertical: spacing.sm,
  },
  streakText: { flex: 1, minWidth: 0 },
  navScroll: { flex: 1 },
  nav: {
    gap: spacing.xs,
  },
  item: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  itemCurrent: {
    backgroundColor: id === 'arcade' ? colors.surface : colors.surfaceMuted,
    borderColor: id === 'arcade' ? colors.lineStrong : 'transparent',
  },
  itemPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  itemLabel: {
    flex: 1,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0.2,
    textTransform: 'none',
  },
}));
