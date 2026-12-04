import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { layout, motion, spacing, useGameTheme } from '@/theme';

interface BackHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** Where to go when the screen was opened directly and has no history. */
  fallback: '/' | '/rewards' | '/character' | '/inventory';
}

/** Header for screens pushed on the stack: a back control and the usual title block. */
export function BackHeader({ eyebrow, title, subtitle, fallback }: BackHeaderProps) {
  const { colors } = useGameTheme();
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('onboarding.back')}
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace(fallback);
        }}
        hitSlop={8}
        style={({ pressed }) => [styles.back, pressed ? styles.pressed : null]}
      >
        <Ionicons name="chevron-back" size={20} color={colors.gold} />
      </Pressable>
      <ScreenHeader eyebrow={eyebrow} title={title} subtitle={subtitle} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  back: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    marginLeft: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: motion.pressOpacity,
  },
});
