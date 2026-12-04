import type { QuestDifficulty } from '@/domain/types';

/** Experience required to leave a level uses round(base * level ^ exponent). */
export const LEVEL_EXPERIENCE_BASE = 100;
export const LEVEL_EXPERIENCE_EXPONENT = 1.5;

/** Unspent attribute points granted each time the character gains a level. */
export const STAT_POINTS_PER_LEVEL = 3;

/** Skill-tree points granted each time the character gains a level. */
export const SKILL_POINTS_PER_LEVEL = 2;

/** Highest rank a skill can reach in the tree. */
export const SKILL_MAX_LEVEL = 5;

/** Active skills that may be equipped for Story combat at once. */
export const MAX_EQUIPPED_ACTIVE_SKILLS = 5;

/** Added to each of a class's primary attributes. It is not stored on the character. */
export const CLASS_PRIMARY_STAT_BONUS = 3;

export const CHARACTER_NAME_MIN = 2;
export const CHARACTER_NAME_MAX = 24;

/** Every new character starts with this value in each attribute. */
export const BASE_STAT_VALUE = 5;

/** Guards applyExperience against a runaway level loop. */
export const MAX_LEVELS_PER_GRANT = 100;

/**
 * Share of a quest's base experience added by one matching passive skill.
 * Each matching skill rounds its own share, then the shares are added.
 */
export const PASSIVE_EXPERIENCE_RATE = 0.1;

export const QUEST_EXPERIENCE: Record<QuestDifficulty, number> = {
  trivial: 15,
  easy: 30,
  normal: 60,
  hard: 110,
  epic: 200,
  legendary: 360,
};

export const QUEST_GOLD: Record<QuestDifficulty, number> = {
  trivial: 5,
  easy: 12,
  normal: 25,
  hard: 50,
  epic: 100,
  legendary: 200,
};

/** Campaign combat stays a side loop. Daily quests remain the main EXP source. */
export const CAMPAIGN_CHAPTER_STAGE_COUNTS = [5, 10, 15, 15, 15] as const;
export const CAMPAIGN_SKILL_MP_COST = 8;
export const CAMPAIGN_RUN_BASE_CHANCE = 0.35;
export const CAMPAIGN_RUN_AGILITY_FACTOR = 0.02;
export const CAMPAIGN_RUN_MAX_CHANCE = 0.8;

// Client previews. The gacha migration enforces the same rules at commit time.
export const GACHA_ROLL_COST = 50;
export const GEAR_ROLL_COUNTS = [1, 5, 10] as const;
export const MAX_UPGRADE_MATERIALS = 4;
export const EXTRA_MATERIAL_SUCCESS = 5;
export const MAX_UPGRADE_SUCCESS = 95;
export const UPGRADE_PITY_START = 3;
export const UPGRADE_PITY_STEP = 5;
export const UPGRADE_PITY_CAP = 20;
export const GACHA_BASE_ODDS = [45, 33, 15, 6, 1] as const;
export const GACHA_MAX_LUCK_ODDS = [35, 28, 22, 11, 4] as const;
export const GACHA_SECONDARY_ODDS = {
  common: 5,
  uncommon: 15,
  rare: 35,
  epic: 60,
  legendary: 80,
} as const;
export const GACHA_STAT_CAP = { coinBoost: 10, luckyRoll: 15, doubleStreak: 15 } as const;
export const UPGRADE_PRIMARY_GAIN = { coinBoost: 2, luckyRoll: 3, doubleStreak: 3 } as const;
export const UPGRADE_SUCCESS = { common: 80, uncommon: 60, rare: 40, epic: 20, legendary: 0 } as const;

/* ---------------------------------------------------------------------------
 * Daily streak. docs/GAME_RULES.md "Daily streak" must match these values.
 * ------------------------------------------------------------------------- */

/** Streak added by a counting day. */
export const STREAK_DAILY_GAIN = 1;

/** Streak added on a day the X2 Streak stat triggers. */
export const STREAK_DOUBLE_GAIN = 2;

/** Highest chance the X2 Streak stat can reach, summed over equipped items. */
export const STREAK_DOUBLE_MAX_CHANCE = 0.15;

/**
 * Days after the missed day during which the streak can be recovered.
 * 2 days = the 48 hours that follow the end of the missed day.
 */
export const STREAK_RECOVERY_WINDOW_DAYS = 2;

/**
 * Free recoveries (fitness challenge or ad) per local calendar month, chosen by
 * the streak that was lost. Checked from the top; the first match wins.
 * A lost streak below the last tier has no free recovery, only shields.
 */
export const STREAK_RECOVERY_TIERS: readonly { minStreak: number; perMonth: number }[] = [
  { minStreak: 200, perMonth: 5 },
  { minStreak: 100, perMonth: 3 },
  { minStreak: 50, perMonth: 2 },
  { minStreak: 10, perMonth: 1 },
];

/** Fitness-challenge recoveries per local calendar month. They also use the free allowance. */
export const STREAK_FITNESS_RECOVERIES_PER_MONTH = 2;

/** Gold price of a Recovery Shield. Lifetime gold earned does not change. */
export const STREAK_SHIELD_GOLD_COST = 1000;

/** Reminder time used until the player picks one. Local `HH:MM`. */
export const STREAK_DEFAULT_REMINDER_TIME = '20:00';

/** Push reminders scheduled ahead, so a player who does not open the app is still reminded. */
export const STREAK_REMINDER_DAYS_AHEAD = 3;

/**
 * Streak values that open the recap after the day counts: the listed days, and
 * every multiple of `STREAK_RECAP_EVERY`. A day that jumps past one by X2 Streak
 * still opens it.
 */
export const STREAK_RECAP_DAYS: readonly number[] = [30, 60];
export const STREAK_RECAP_EVERY = 100;

/**
 * Streak values where the streak flame takes its next look (Spark through Eternal).
 * Purely visual: reaching one grants nothing. See docs/GAME_RULES.md#flame-ranks.
 */
export const STREAK_FLAME_DAYS: readonly number[] = [1, 3, 7, 14, 30, 60, 90, 100, 180, 365, 500, 730];
