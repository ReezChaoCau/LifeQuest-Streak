import { z } from 'zod';

import { supabase, throwIfError } from '@/data/supabase/client';
import { DomainError } from '@/domain/errors';
import type { GEAR_ROLL_COUNTS } from '@/domain/rules';
import { gachaResultSchema } from '@/domain/schemas';
import type { ItemRarity } from '@/domain/types';

export type GachaAction =
  | { kind: 'roll'; count: (typeof GEAR_ROLL_COUNTS)[number] }
  | { kind: 'upgrade'; targetId: string; materialIds: string[]; targetRarity: ItemRarity };

export type GachaResult = z.infer<typeof gachaResultSchema>;

export async function playGacha(requestId: string, action: GachaAction) {
  const upgrade = action.kind === 'upgrade' ? action : null;
  const { data, error } = await supabase.rpc('play_gear_workshop', {
    p_request_id: requestId,
    p_roll_count: action.kind === 'roll' ? action.count : null,
    p_target_id: upgrade?.targetId ?? null,
    p_target_rarity: upgrade?.targetRarity ?? null,
    p_material_ids: upgrade?.materialIds ?? [],
  });
  if (error && ['gold_short', 'invalid_material', 'upgrade_equipped', 'max_rarity', 'target_changed', 'request_invalid'].includes(error.message)) {
    throw new DomainError(error.message);
  }
  throwIfError(error, 'Could not play gacha.');
  return z.array(gachaResultSchema).min(1).max(10).parse(data);
}

export async function getUpgradeFailureStreak(): Promise<number> {
  const { data, error } = await supabase.rpc('get_upgrade_failure_streak');
  throwIfError(error, 'Could not load the upgrade chance.');
  return z.number().int().nonnegative().parse(data);
}
