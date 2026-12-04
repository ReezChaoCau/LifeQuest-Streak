import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { ITEM_RARITIES, type ItemRarity } from '@/domain/types';
import { RARITY_COLOR } from '@/features/equipment/rarityColor';
import { spacing } from '@/theme';

/** Rarity name with a tier mark. Filled pips count the tier so colour is never the only cue. */
export function RarityLabel({ rarity, pips = false }: { rarity: ItemRarity; pips?: boolean }) {
  const { t } = useTranslation();
  const tone = RARITY_COLOR[rarity];
  const tier = ITEM_RARITIES.indexOf(rarity) + 1;
  return (
    <View style={styles.row}>
      {pips ? (
        <View style={styles.pips}>
          {ITEM_RARITIES.map((name, i) => (
            <View key={name} style={[styles.pip, { borderColor: tone, backgroundColor: i < tier ? tone : 'transparent' }]} />
          ))}
        </View>
      ) : (
        <View style={[styles.dot, { backgroundColor: tone }]} />
      )}
      <AppText variant="label" color={tone}>
        {t(`rewards.rarities.${rarity}`)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  dot: {
    width: 6,
    height: 6,
    transform: [{ rotate: '45deg' }],
  },
  pips: {
    flexDirection: 'row',
    gap: 3,
  },
  pip: {
    width: 5,
    height: 5,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
});
