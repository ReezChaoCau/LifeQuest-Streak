import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { createThemedStyles, useGameTheme } from '@/theme';

export function CoinMark() {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  return (
    <View style={styles.coin} accessibilityElementsHidden>
      <AppText variant="label" color={colors.ink} style={styles.mark}>
        G
      </AppText>
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  coin: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0,
  },
}));
