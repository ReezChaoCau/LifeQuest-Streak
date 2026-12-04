import { getCharacterByPlayerId, listCharacterSkills } from '@/data/repositories/characterRepository';
import { getInventory } from '@/data/repositories/inventoryRepository';
import { getPlayer } from '@/data/repositories/playerRepository';
import { achievementRewardNotice } from '@/domain/services/rewardNotice';
import { equippedSlotsFrom, settleAchievements } from '@/game/achievements/settleAchievements';
import { useInventoryStore } from '@/stores/inventoryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useProgressStore } from '@/stores/progressStore';
import { useRewardNoticeStore } from '@/stores/rewardNoticeStore';
import { useSkillNoticeStore, useSkillStore } from '@/stores/skillStore';

export async function refreshCollection() {
  const player = await getPlayer();
  const [inventory, character] = await Promise.all([getInventory(player.id), getCharacterByPlayerId(player.id)]);
  const now = new Date();
  const settlement = await settleAchievements({
    player, character, completions: [], skills: await listCharacterSkills(character.id),
    ownedItemIds: inventory.entries.map((entry) => entry.itemId),
    equippedSlots: equippedSlotsFrom(inventory.equipment),
    scope: 'collection', now, unlockedAt: now.toISOString(),
  });
  useInventoryStore.getState().setInventory(inventory, useInventoryStore.getState().items);
  usePlayerStore.getState().setProfile(settlement.player, settlement.character);
  useSkillStore.getState().setSkills(settlement.skills);
  if (settlement.newSkillIds.length) useSkillNoticeStore.getState().show(settlement.newSkillIds);
  if (settlement.unlocks.length) {
    useProgressStore.getState().addUnlocked(settlement.unlocks);
    useRewardNoticeStore.getState().show(achievementRewardNotice({
      level: settlement.character.level, levelsGained: settlement.levelsGained, milestones: settlement.grants,
    }));
  }
  return inventory;
}
