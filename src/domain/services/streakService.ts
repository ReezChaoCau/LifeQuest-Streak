import { STREAK_MILESTONE_GIFTS, streakGiftsThrough, type StreakMilestoneGift } from '@/domain/catalog/streakGifts';
import { STREAK_FITNESS_CHALLENGES, type StreakFitnessChallengeId } from '@/domain/catalog/streakRecovery';
import { DomainError } from '@/domain/errors';
import {
  STREAK_DAILY_GAIN,
  STREAK_DEFAULT_REMINDER_TIME,
  STREAK_DOUBLE_GAIN,
  STREAK_DOUBLE_MAX_CHANCE,
  STREAK_FITNESS_RECOVERIES_PER_MONTH,
  STREAK_RECAP_DAYS,
  STREAK_RECAP_EVERY,
  STREAK_RECOVERY_TIERS,
  STREAK_RECOVERY_WINDOW_DAYS,
  STREAK_SHIELD_GOLD_COST,
} from '@/domain/rules';
import { localDateKey } from '@/domain/services/recurrence';
import type {
  Quest,
  QuestCompletion,
  StreakRecovery,
  StreakRecoveryMethod,
  StreakReminder,
  StreakState,
} from '@/domain/types';

/*
 * Daily streak rules. Pure: no database, no stores, no clock. Callers pass the
 * local day as `YYYY-MM-DD` (see `localDateKey`). docs/GAME_RULES.md "Daily streak".
 */

// ---------------------------------------------------------------------------
// What counts
// ---------------------------------------------------------------------------

/**
 * Completing this quest keeps the daily streak alive.
 * Today: system daily quests only. Widen this predicate to change the rule.
 */
export function countsTowardStreak(quest: Pick<Quest, 'source' | 'questType'>): boolean {
  return quest.source === 'system' && quest.questType === 'daily';
}

/**
 * Local days, oldest first, on which the save has a completion that counts.
 * Used to rebuild the streak for a save made before streak core, or after a
 * streak write failed.
 */
export function countingDays(
  quests: readonly Pick<Quest, 'id' | 'source' | 'questType'>[],
  completions: readonly Pick<QuestCompletion, 'questId' | 'completedAt'>[],
): string[] {
  const counting = new Set(quests.filter(countsTowardStreak).map((quest) => quest.id));
  const days = new Set<string>();
  for (const completion of completions) {
    const date = new Date(completion.completedAt);
    if (counting.has(completion.questId) && !Number.isNaN(date.getTime())) {
      days.add(localDateKey(date));
    }
  }
  return [...days].sort();
}

// ---------------------------------------------------------------------------
// Calendar helpers (local days)
// ---------------------------------------------------------------------------

function parseDay(day: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!match) {
    throw new DomainError(`Invalid local day ${day}.`);
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function shiftDay(day: string, days: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

/** Whole local days from `from` to `to`. Daylight-saving safe. */
export function daysBetween(from: string, to: string): number {
  const start = parseDay(from);
  const end = parseDay(to);
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / 86_400_000);
}

function monthOf(day: string): string {
  return day.slice(0, 7);
}

// ---------------------------------------------------------------------------
// State transitions
// ---------------------------------------------------------------------------

export function emptyStreakState(playerId: string, updatedAt: string): StreakState {
  return {
    playerId,
    currentStreak: 0,
    bestStreak: 0,
    lastActiveOn: null,
    runId: null,
    brokenStreak: 0,
    brokenRunId: null,
    missedOn: null,
    updatedAt,
  };
}

/**
 * Applies the passage of time. When a whole local day passed without a counting
 * completion, the streak breaks: the lost value and its run are kept for recovery,
 * and the current streak becomes 0. Safe to call any number of times.
 */
export function settleStreak(state: StreakState, today: string): StreakState {
  if (!state.lastActiveOn || state.currentStreak === 0) {
    return state;
  }
  if (daysBetween(state.lastActiveOn, today) < 2) {
    return state;
  }
  return {
    ...state,
    brokenStreak: state.currentStreak,
    brokenRunId: state.runId,
    missedOn: shiftDay(state.lastActiveOn, 1),
    currentStreak: 0,
    runId: null,
  };
}

export interface StreakAdvance {
  state: StreakState;
  /** 0 when the day already counted. */
  gained: number;
  doubled: boolean;
}

/**
 * Records a counting completion on `day`. The first one of a day adds 1, or 2
 * when `doubled` (the X2 Streak roll). Later ones on the same day add nothing.
 * A streak at 0 starts a new run with `newRunId`.
 */
export function recordStreakActivity(
  state: StreakState,
  day: string,
  options: { doubled: boolean; newRunId: string; updatedAt: string },
): StreakAdvance {
  const settled = settleStreak(state, day);
  if (settled.lastActiveOn && daysBetween(settled.lastActiveOn, day) <= 0) {
    return { state: settled, gained: 0, doubled: false };
  }
  const gained = options.doubled ? STREAK_DOUBLE_GAIN : STREAK_DAILY_GAIN;
  const currentStreak = settled.currentStreak + gained;
  return {
    state: {
      ...settled,
      currentStreak,
      bestStreak: Math.max(settled.bestStreak, currentStreak),
      lastActiveOn: day,
      runId: settled.currentStreak === 0 || !settled.runId ? options.newRunId : settled.runId,
      updatedAt: options.updatedAt,
    },
    gained,
    doubled: options.doubled,
  };
}

/** True when reaching `streak` opens the recap. */
export function isStreakRecapDay(streak: number): boolean {
  return streak > 0 && (STREAK_RECAP_DAYS.includes(streak) || streak % STREAK_RECAP_EVERY === 0);
}

/**
 * The recap milestone a gain from `previous` to `current` passed, or null.
 * When an X2 day passes over one, that milestone is returned.
 */
export function streakRecapMilestone(previous: number, current: number): number | null {
  for (let day = current; day > previous; day--) {
    if (isStreakRecapDay(day)) return day;
  }
  return null;
}

/** Total X2 Streak chance from equipped items, capped by the rule. */
export function streakDoubleChance(itemChances: readonly number[]): number {
  const total = itemChances.reduce((sum, chance) => sum + Math.max(0, chance), 0);
  return Math.min(STREAK_DOUBLE_MAX_CHANCE, total);
}

/** `roll` is a number in [0, 1), e.g. `Math.random()`. */
export function rollStreakDouble(chance: number, roll: number): boolean {
  return roll < Math.min(STREAK_DOUBLE_MAX_CHANCE, Math.max(0, chance));
}

// ---------------------------------------------------------------------------
// Recovery
// ---------------------------------------------------------------------------

/** Free recoveries per calendar month for a lost streak of this size. */
export function freeRecoveriesPerMonth(lostStreak: number): number {
  return STREAK_RECOVERY_TIERS.find((tier) => lostStreak >= tier.minStreak)?.perMonth ?? 0;
}

export function isFreeRecoveryMethod(method: StreakRecoveryMethod): boolean {
  return method === 'fitness' || method === 'ad';
}

export type RecoveryRefusal =
  | 'no_free_recovery_left'
  | 'no_fitness_recovery_left'
  | 'not_enough_gold';

export interface RecoveryMethodOption {
  available: boolean;
  refusal: RecoveryRefusal | null;
}

export interface StreakRecoveryOffer {
  missedOn: string;
  /** Last local day the recovery can be completed. */
  expiresOn: string;
  lostStreak: number;
  /** The streak after recovery: lost streak plus anything earned since. */
  restoredStreak: number;
  freeAllowance: number;
  freeUsed: number;
  fitnessUsed: number;
  shieldGoldCost: number;
  methods: Record<StreakRecoveryMethod, RecoveryMethodOption>;
}

function completedThisMonth(recoveries: readonly StreakRecovery[], today: string): StreakRecovery[] {
  return recoveries.filter(
    (recovery) =>
      recovery.status === 'completed' &&
      recovery.completedAt !== null &&
      monthOf(localDateKey(new Date(recovery.completedAt))) === monthOf(today),
  );
}

/**
 * The recovery the player can take today, or null. A streak is recoverable when
 * exactly one local day was missed and today is within the recovery window after it.
 */
export function streakRecoveryOffer(
  state: StreakState,
  today: string,
  recoveries: readonly StreakRecovery[],
  gold: number,
): StreakRecoveryOffer | null {
  const settled = settleStreak(state, today);
  const { missedOn, brokenStreak, lastActiveOn } = settled;
  if (!missedOn || brokenStreak <= 0) {
    return null;
  }
  const sinceMissed = daysBetween(missedOn, today);
  if (sinceMissed < 1 || sinceMissed > STREAK_RECOVERY_WINDOW_DAYS) {
    return null;
  }
  // Only one missed day may be repaired: every day after it, up to yesterday, must have counted.
  const activeAfterMiss = lastActiveOn !== null && daysBetween(missedOn, lastActiveOn) > 0;
  if (!activeAfterMiss && sinceMissed > 1) {
    return null;
  }

  const thisMonth = completedThisMonth(recoveries, today);
  const freeAllowance = freeRecoveriesPerMonth(brokenStreak);
  const freeUsed = thisMonth.filter((recovery) => isFreeRecoveryMethod(recovery.method)).length;
  const fitnessUsed = thisMonth.filter((recovery) => recovery.method === 'fitness').length;
  const freeLeft = freeUsed < freeAllowance;

  const option = (refusal: RecoveryRefusal | null): RecoveryMethodOption => ({
    available: refusal === null,
    refusal,
  });

  return {
    missedOn,
    expiresOn: shiftDay(missedOn, STREAK_RECOVERY_WINDOW_DAYS),
    lostStreak: brokenStreak,
    restoredStreak: brokenStreak + settled.currentStreak,
    freeAllowance,
    freeUsed,
    fitnessUsed,
    shieldGoldCost: STREAK_SHIELD_GOLD_COST,
    methods: {
      fitness: option(
        !freeLeft
          ? 'no_free_recovery_left'
          : fitnessUsed >= STREAK_FITNESS_RECOVERIES_PER_MONTH
            ? 'no_fitness_recovery_left'
            : null,
      ),
      ad: option(freeLeft ? null : 'no_free_recovery_left'),
      shield_gold: option(gold >= STREAK_SHIELD_GOLD_COST ? null : 'not_enough_gold'),
      // Real-money purchase is mocked for the demo: always offered, nothing is charged.
      shield_purchase: option(null),
    },
  };
}

/** Throws when the method cannot be used today. Returns the gold the method costs. */
export function assertRecoveryMethod(
  offer: StreakRecoveryOffer | null,
  method: StreakRecoveryMethod,
): { goldCost: number } {
  if (!offer) {
    throw new DomainError('streak_not_recoverable');
  }
  const choice = offer.methods[method];
  if (!choice.available) {
    throw new DomainError(choice.refusal ?? 'streak_not_recoverable');
  }
  return { goldCost: method === 'shield_gold' ? offer.shieldGoldCost : 0 };
}

/**
 * Repairs the missed day. The lost streak and anything earned since are joined,
 * and the original run continues, so gifts already earned on it are not earned again.
 * The repaired day itself adds nothing.
 */
export function applyStreakRecovery(state: StreakState, today: string, updatedAt: string): StreakState {
  const settled = settleStreak(state, today);
  const { missedOn } = settled;
  if (!missedOn || settled.brokenStreak <= 0) {
    throw new DomainError('streak_not_recoverable');
  }
  const currentStreak = settled.brokenStreak + settled.currentStreak;
  const lastActiveOn =
    settled.lastActiveOn && daysBetween(missedOn, settled.lastActiveOn) > 0 ? settled.lastActiveOn : missedOn;
  return {
    ...settled,
    currentStreak,
    bestStreak: Math.max(settled.bestStreak, currentStreak),
    lastActiveOn,
    runId: settled.brokenRunId ?? settled.runId,
    brokenStreak: 0,
    brokenRunId: null,
    missedOn: null,
    updatedAt,
  };
}

/** Deterministic pick so a reopened app shows the same challenge for the same missed day. */
export function fitnessChallengeFor(missedOn: string, attempt: number): StreakFitnessChallengeId {
  const serial = daysBetween('2026-01-01', missedOn) + attempt;
  const count = STREAK_FITNESS_CHALLENGES.length;
  return STREAK_FITNESS_CHALLENGES[((serial % count) + count) % count] ?? STREAK_FITNESS_CHALLENGES[0];
}

// ---------------------------------------------------------------------------
// Milestone gifts
// ---------------------------------------------------------------------------

/**
 * Gifts the current run has reached and not yet received. Uses "reached" rather
 * than "equal", so a +2 day that jumps over a milestone still earns it.
 */
export function dueStreakGifts(
  state: StreakState,
  earnedDaysForRun: readonly number[],
): StreakMilestoneGift[] {
  if (!state.runId) {
    return [];
  }
  const earned = new Set(earnedDaysForRun);
  return streakGiftsThrough(state.currentStreak).filter(
    (gift) => gift.days <= state.currentStreak && !earned.has(gift.days),
  );
}

export function nextStreakMilestone(currentStreak: number): { days: number; remaining: number } | null {
  const next = STREAK_MILESTONE_GIFTS.find((gift) => gift.days > currentStreak)
    ?? { days: 110 + Math.floor(Math.max(0, currentStreak - 100) / 10) * 10 };
  return next ? { days: next.days, remaining: next.days - currentStreak } : null;
}

// ---------------------------------------------------------------------------
// Warnings and reminders
// ---------------------------------------------------------------------------

/**
 * - `idle`: no streak running and nothing to recover
 * - `safe`: today already counted
 * - `at_risk`: a streak is running and today has not counted yet
 * - `urgent`: at risk, and the reminder time has passed
 * - `recoverable`: the streak broke and can still be recovered
 */
export type StreakStatus = 'idle' | 'safe' | 'at_risk' | 'urgent' | 'recoverable';

export interface StreakView {
  currentStreak: number;
  bestStreak: number;
  countedToday: boolean;
  status: StreakStatus;
  nextMilestone: { days: number; remaining: number } | null;
  recovery: StreakRecoveryOffer | null;
}

export function defaultStreakReminder(): StreakReminder {
  return { enabled: true, time: STREAK_DEFAULT_REMINDER_TIME };
}

export function parseReminderTime(time: string): { hours: number; minutes: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) {
    throw new DomainError('invalid_reminder_time');
  }
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

function reminderMoment(day: string, time: string): Date {
  const { hours, minutes } = parseReminderTime(time);
  const date = parseDay(day);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function streakView(input: {
  state: StreakState;
  now: Date;
  reminder: StreakReminder;
  recoveries: readonly StreakRecovery[];
  gold: number;
}): StreakView {
  const today = localDateKey(input.now);
  const settled = settleStreak(input.state, today);
  const countedToday = settled.lastActiveOn === today;
  const recovery = streakRecoveryOffer(settled, today, input.recoveries, input.gold);
  let status: StreakStatus = 'idle';
  if (recovery) {
    status = 'recoverable';
  } else if (countedToday) {
    status = 'safe';
  } else if (settled.currentStreak > 0) {
    status = input.now >= reminderMoment(today, input.reminder.time) ? 'urgent' : 'at_risk';
  }
  return {
    currentStreak: settled.currentStreak,
    bestStreak: settled.bestStreak,
    countedToday,
    status,
    nextMilestone: nextStreakMilestone(settled.currentStreak),
    recovery,
  };
}

export type StreakReminderKind = 'today' | 'recover' | 'upcoming';

export interface PlannedStreakReminder {
  at: Date;
  kind: StreakReminderKind;
  /** The streak at stake when the reminder fires. */
  streak: number;
}

/**
 * Local reminders to schedule from `now`. Today's is skipped when today already
 * counted or its time has passed. Later days are always planned; the plan is
 * rebuilt whenever the streak changes, so a reminder never outlives its reason.
 */
export function planStreakReminders(input: {
  view: StreakView;
  now: Date;
  reminder: StreakReminder;
  daysAhead: number;
}): PlannedStreakReminder[] {
  if (!input.reminder.enabled) {
    return [];
  }
  const today = localDateKey(input.now);
  const planned: PlannedStreakReminder[] = [];
  for (let offset = 0; offset < input.daysAhead; offset += 1) {
    const day = shiftDay(today, offset);
    const at = reminderMoment(day, input.reminder.time);
    if (at <= input.now) {
      continue;
    }
    if (offset === 0) {
      if (input.view.countedToday) {
        continue;
      }
      const recovering = input.view.status === 'recoverable';
      planned.push({
        at,
        kind: recovering ? 'recover' : 'today',
        streak: recovering ? (input.view.recovery?.lostStreak ?? 0) : input.view.currentStreak,
      });
      continue;
    }
    planned.push({ at, kind: 'upcoming', streak: input.view.currentStreak });
  }
  return planned;
}
