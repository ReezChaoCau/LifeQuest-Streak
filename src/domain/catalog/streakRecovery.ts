/**
 * Small fitness challenges that pay for a free streak recovery.
 * Titles and descriptions live in the locale catalogs under `streak.challenges.<id>`.
 */
export const STREAK_FITNESS_CHALLENGES = [
  'pushups-20',
  'squats-30',
  'pullups-5',
  'plank-60s',
  'run-2km',
] as const;

export type StreakFitnessChallengeId = (typeof STREAK_FITNESS_CHALLENGES)[number];

export function isStreakFitnessChallenge(value: string): value is StreakFitnessChallengeId {
  return (STREAK_FITNESS_CHALLENGES as readonly string[]).includes(value);
}
