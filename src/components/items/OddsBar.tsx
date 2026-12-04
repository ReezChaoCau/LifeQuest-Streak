import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { ITEM_RARITIES } from '@/domain/types';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

interface OddsBarProps {
  odds: readonly number[];
  base?: readonly number[];
  legend?: boolean;
}

function percent(value: number) {
  return `${Number(value.toFixed(1))}%`;
}

/** Five-tier draw chances as one segmented bar, with the shift from base odds when Lucky Roll is worn. */
export function OddsBar({ odds, base, legend = true }: OddsBarProps) {
  const { id, rarityColors, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const summary = ITEM_RARITIES.map((rarity, i) => `${t(`rewards.rarities.${rarity}`)} ${percent(odds[i] ?? 0)}`).join(', ');
  return (
    <View style={styles.wrap}>
      <View style={styles.bar} accessible accessibilityLabel={summary}>
        {ITEM_RARITIES.map((rarity, i) => (
          <View key={rarity} style={{ flex: Math.max(odds[i] ?? 0, 0.6), backgroundColor: rarityColors[rarity].base }} />
        ))}
      </View>
      {legend ? (
        <View style={styles.legend}>
          {ITEM_RARITIES.map((rarity, i) => {
            const delta = base ? (odds[i] ?? 0) - (base[i] ?? 0) : 0;
            return (
              <View key={rarity} style={styles.cell}>
                <View style={styles.nameRow}>
                  <View style={[styles.swatch, { backgroundColor: rarityColors[rarity].base }]} />
                  <AppText variant="caption" numberOfLines={1} style={styles.name}>
                    {t(`rewards.rarities.${rarity}`)}
                  </AppText>
                </View>
                <AppText variant="heading" color={rarityColors[rarity].base}>
                  {percent(odds[i] ?? 0)}
                </AppText>
                {Math.abs(delta) >= 0.05 ? (
                  <AppText variant="caption" color={delta > 0 ? colors.sage : colors.muted}>
                    {delta > 0 ? '+' : '−'}
                    {Number(Math.abs(delta).toFixed(1))}
                  </AppText>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const stylesByTheme = createThemedStyles(({ radius }) => StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  bar: {
    flexDirection: 'row',
    height: 10,
    gap: 2,
    borderRadius: radius.xs,
    overflow: 'hidden',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  cell: {
    minWidth: 88,
    flexGrow: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  swatch: {
    width: 6,
    height: 6,
    transform: [{ rotate: '45deg' }],
  },
  name: {
    flexShrink: 1,
  },
}));
