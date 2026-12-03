import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { EquipmentSlot, ItemRarity } from '@/domain/types';
import { RARITY_COLOR, RARITY_GLOW } from '@/features/equipment/rarityColor';
import { colors } from '@/theme';

export const SLOT_ICON: Record<EquipmentSlot, keyof typeof MaterialCommunityIcons.glyphMap> = {
  weapon: 'sword',
  armor: 'shield-half-full',
  accessory: 'ring',
};

interface ItemGlyphProps {
  slot: EquipmentSlot;
  rarity?: ItemRarity;
  size?: number;
}

/** A slot icon set inside a rotated square that carries the rarity hue. */
export function ItemGlyph({ slot, rarity, size = 44 }: ItemGlyphProps) {
  const tone = rarity ? RARITY_COLOR[rarity] : colors.faint;
  const inner = Math.round(size * 0.72);
  return (
    <View style={[styles.wrap, { width: size, height: size }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View
        style={[
          styles.diamond,
          {
            width: inner,
            height: inner,
            borderColor: tone,
            backgroundColor: rarity ? RARITY_GLOW[rarity] : 'transparent',
          },
        ]}
      />
      <MaterialCommunityIcons name={SLOT_ICON[slot]} size={Math.round(size * 0.42)} color={tone} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamond: {
    position: 'absolute',
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
});
