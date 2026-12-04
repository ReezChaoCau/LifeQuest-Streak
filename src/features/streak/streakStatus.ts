/**
 * Display model for streak screens.
 *
 * The streak core (count, recovery, milestone gifts) is being built separately. Until it lands,
 * this adapter reads the daily streak the app already derives from completed dailies. When the
 * core is merged, replace `useStreakStatus` with its store and keep the `StreakStatus` shape.
 */
import { useEffect, useState } from 'react';

import { GACHA_CATALOG } from '@/domain/catalog/items';
import { activityOverview, type DayMark } from '@/domain/services/activityService';
import { equippedGachaStats } from '@/domain/services/gachaService';
import type { ItemRarity } from '@/domain/types';
import { useInventoryStore } from '@/stores/inventoryStore';
import { useQuestStore } from '@/stores/questStore';

/** Milestones from the team spec. The streak core owns the real list and gifts. */
export const STREAK_MILESTONES = [7, 14, 30, 45, 60] as const;

/** Assumed gift tier and free draws per milestone, shown until the core supplies its own. */
export const MILESTONE_GIFT: Record<(typeof STREAK_MILESTONES)[number], { rarity: ItemRarity; draws: number }> = {
  7: { rarity: 'uncommon', draws: 1 },
  14: { rarity: 'rare', draws: 2 },
  30: { rarity: 'epic', draws: 3 },
  45: { rarity: 'epic', draws: 4 },
  60: { rarity: 'legendary', draws: 5 },
};

export type StreakState = 'secured' | 'atRisk' | 'broken' | 'idle';

export interface StreakStatus {
  days: number;
  state: StreakState;
  /** Time left before local midnight, when an unsecured streak breaks. */
  hoursLeft: number;
  minutesLeft: number;
  previousMilestone: number;
  nextMilestone: number | null;
  week: DayMark[];
  doubleStreakChance: number;
  /** Recovery and gift claims arrive with the streak core. */
  coreReady: boolean;
}

export function deriveStreakState(days: number, securedToday: boolean, hasHistory: boolean): StreakState {
  if (days === 0) return hasHistory ? 'broken' : 'idle';
  return securedToday ? 'secured' : 'atRisk';
}

export function giftPreviewItem(rarity: ItemRarity): string {
  return GACHA_CATALOG.find((piece) => piece.rarity === rarity)?.id ?? GACHA_CATALOG[0]!.id;
}

function useMinuteClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function useStreakStatus(): StreakStatus {
  const now = useMinuteClock();
  const quests = useQuestStore((state) => state.quests);
  const occurrences = useQuestStore((state) => state.occurrences);
  const completions = useQuestStore((state) => state.completions);
  const inventory = useInventoryStore((state) => state.inventory);

  const overview = activityOverview(quests, occurrences, completions, now);
  const days = overview.dailyStreak;
  const securedToday = overview.dailyCompleted > 0;
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const left = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 60_000));

  return {
    days,
    state: deriveStreakState(days, securedToday, completions.length > 0),
    hoursLeft: Math.floor(left / 60),
    minutesLeft: left % 60,
    previousMilestone: [...STREAK_MILESTONES].reverse().find((mark) => mark <= days) ?? 0,
    nextMilestone: STREAK_MILESTONES.find((mark) => mark > days) ?? null,
    week: overview.week,
    doubleStreakChance: inventory ? equippedGachaStats(inventory).doubleStreak : 0,
    coreReady: false,
  };
}
