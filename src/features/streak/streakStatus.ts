import { useEffect, useState } from 'react';

import { STREAK_MILESTONE_GIFTS, streakGiftsThrough } from '@/domain/catalog/streakGifts';
import { activityOverview, type DayMark } from '@/domain/services/activityService';
import { equippedGachaStats } from '@/domain/services/gachaService';
import type { StreakRecoveryOffer } from '@/domain/services/streakService';
import { useInventoryStore } from '@/stores/inventoryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useQuestStore } from '@/stores/questStore';
import { selectStreakView, useStreakStore } from '@/stores/streakStore';

const milestones = STREAK_MILESTONE_GIFTS.map((gift) => gift.days);

export type StreakState = 'secured' | 'atRisk' | 'broken' | 'idle';

export interface StreakStatus {
  days: number;
  state: StreakState;
  /** Time left before local midnight, when an unsecured streak breaks. */
  hoursLeft: number;
  minutesLeft: number;
  dayRemaining: number;
  previousMilestone: number;
  nextMilestone: number | null;
  week: DayMark[];
  doubleStreakChance: number;
  recovery: StreakRecoveryOffer | null;
}

export function deriveStreakState(days: number, securedToday: boolean, hasHistory: boolean): StreakState {
  if (days === 0) return hasHistory ? 'broken' : 'idle';
  return securedToday ? 'secured' : 'atRisk';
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
  const gold = usePlayerStore((state) => state.player?.gold ?? 0);
  const streak = useStreakStore();
  const view = selectStreakView(streak, gold, now);

  const overview = activityOverview(quests, occurrences, completions, now);
  const days = view?.currentStreak ?? 0;
  const securedToday = view?.countedToday ?? false;
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const left = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 60_000));

  return {
    days,
    state: deriveStreakState(days, securedToday, Boolean(view?.bestStreak)),
    hoursLeft: Math.floor(left / 60),
    minutesLeft: left % 60,
    dayRemaining: (midnight.getTime() - now.getTime()) / (midnight.getTime() - dayStart.getTime()),
    previousMilestone: streakGiftsThrough(days).at(-1)?.days ?? 0,
    nextMilestone: view?.nextMilestone?.days ?? (view ? null : milestones[0] ?? null),
    week: overview.week,
    doubleStreakChance: inventory ? equippedGachaStats(inventory).doubleStreak : 0,
    recovery: view?.recovery ?? null,
  };
}
