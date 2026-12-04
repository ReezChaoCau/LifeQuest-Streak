-- Streak core: stored daily streak, recoveries, and milestone gifts.
-- Rules: docs/GAME_RULES.md "Daily streak". Unions must match src/domain/types.ts.

CREATE TABLE public.streak_states (
  player_id UUID PRIMARY KEY REFERENCES public.players (id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  best_streak INTEGER NOT NULL DEFAULT 0 CHECK (best_streak >= 0),
  last_active_on DATE,
  run_id UUID,
  broken_streak INTEGER NOT NULL DEFAULT 0 CHECK (broken_streak >= 0),
  broken_run_id UUID,
  missed_on DATE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.streak_recoveries (
  id UUID PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES public.players (id) ON DELETE CASCADE,
  missed_on DATE NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('fitness', 'ad', 'shield_gold', 'shield_purchase')),
  challenge_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed')),
  restored_streak INTEGER NOT NULL DEFAULT 0 CHECK (restored_streak >= 0),
  gold_spent INTEGER NOT NULL DEFAULT 0 CHECK (gold_spent >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- One completed recovery per missed day.
CREATE UNIQUE INDEX idx_streak_recoveries_once
  ON public.streak_recoveries (player_id, missed_on)
  WHERE status = 'completed';

CREATE TABLE public.streak_gifts (
  id UUID PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES public.players (id) ON DELETE CASCADE,
  run_id UUID NOT NULL,
  milestone_days INTEGER NOT NULL CHECK (milestone_days > 0),
  min_rarity TEXT NOT NULL CHECK (min_rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')),
  gacha_rolls INTEGER NOT NULL DEFAULT 0 CHECK (gacha_rolls >= 0),
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  claimed_at TIMESTAMPTZ,
  UNIQUE (player_id, run_id, milestone_days)
);

ALTER TABLE public.streak_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_recoveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_gifts ENABLE ROW LEVEL SECURITY;

CREATE POLICY streak_states_all ON public.streak_states FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = player_id) WITH CHECK ((SELECT auth.uid()) = player_id);
CREATE POLICY streak_recoveries_all ON public.streak_recoveries FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = player_id) WITH CHECK ((SELECT auth.uid()) = player_id);
CREATE POLICY streak_gifts_all ON public.streak_gifts FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = player_id) WITH CHECK ((SELECT auth.uid()) = player_id);
