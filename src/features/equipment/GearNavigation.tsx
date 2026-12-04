import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { createThemedStyles, layout, spacing, useGameTheme } from '@/theme';

const destinations = [
  { screen: 'gacha', path: '/gacha', icon: 'treasure-chest' },
  { screen: 'inventory', path: '/inventory', icon: 'bag-personal-outline' },
  { screen: 'upgrade', path: '/upgrade', icon: 'hammer-wrench' },
] as const;

export function GearNavigation({ active }: { active: typeof destinations[number]['screen'] }) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View accessibilityRole="tablist" style={styles.bar}>
      {destinations.map(({ screen, path, icon }) => {
        const selected = active === screen;
        const color = selected ? colors.goldBright : colors.parchmentDim;
        return (
          <Pressable key={screen} accessibilityRole="tab" accessibilityLabel={t(`gearNav.${screen}`)} aria-selected={selected} accessibilityState={{ selected }}
            onPress={() => { if (!selected) router.navigate(path); }}
            style={({ pressed }) => [styles.link, selected && styles.active, pressed && styles.pressed]}>
            <MaterialCommunityIcons name={icon} size={18} color={color} />
            <AppText variant="caption" color={color} style={styles.label} numberOfLines={1}>{t(`gearNav.${screen}`)}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors, radius }) => StyleSheet.create({
  bar: {
    flexDirection: 'row', alignSelf: 'flex-start', width: '100%', maxWidth: 520,
    borderRadius: radius.xs, backgroundColor: colors.surfaceMuted, padding: 3,
  },
  link: {
    minHeight: layout.touchTarget, flexBasis: 0, flexGrow: 1, flexShrink: 1, minWidth: 0,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: spacing.xs, padding: spacing.xs, borderWidth: 1,
    borderColor: 'transparent', borderRadius: radius.xs,
  },
  active: { borderColor: colors.goldDeep, backgroundColor: colors.surface },
  label: { textAlign: 'center' },
  pressed: { opacity: 0.8 },
}));
