import { supabase, throwIfError } from '@/data/supabase/client';
import { DomainError } from '@/domain/errors';
import type { ItemRarity } from '@/domain/types';
import { gachaResultSchema } from '@/domain/schemas';

export type GachaAction =
  | { kind: 'roll' }
  | { kind: 'upgrade'; targetId: string; materialId: string; targetRarity: ItemRarity };

export async function playGacha(requestId: string, action: GachaAction) {
  const { data, error } = await supabase.rpc('play_gacha', {
    p_request_id: requestId, p_action: action.kind,
    p_target_id: action.kind === 'upgrade' ? action.targetId : null,
    p_target_rarity: action.kind === 'upgrade' ? action.targetRarity : null,
    p_material_id: action.kind === 'upgrade' ? action.materialId : null,
  });
  if (error && ['gold_short', 'invalid_material', 'upgrade_equipped', 'max_rarity', 'target_changed', 'request_invalid'].includes(error.message)) {
    throw new DomainError(error.message);
  }
  throwIfError(error, 'Could not play gacha.');
  return gachaResultSchema.parse(data);
}
