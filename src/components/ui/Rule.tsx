import { StyleSheet, View } from 'react-native';

import { createThemedStyles, spacing, useGameTheme } from '@/theme';

export function Rule() {
  const { id } = useGameTheme();
  const styles = stylesByTheme[id];
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <View style={styles.diamond} />
      <View style={styles.line} />
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ colors }) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  diamond: {
    width: 5,
    height: 5,
    backgroundColor: colors.goldDeep,
    transform: [{ rotate: '45deg' }],
  },
}));
