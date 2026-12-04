# LifeQuest architecture

The save is per account in Supabase (Auth + Postgres + RLS). Zustand is the copy the screens read. Domain services decide what a legal change is, and they do not touch either store.

```text
Screen
  reads Zustand

Command
  reads repositories
  calls a pure domain service
  writes repositories (cloud)
  then updates Zustand

Bootstrap
  requires a signed-in session
  loads the player for auth.uid()
  hydrates stores when a completed save exists
  otherwise leaves the app on onboarding
```

## Layers

| Path | Responsibility |
| --- | --- |
| `app/` | Route files. Each tab re-exports a feature screen. |
| `src/features/` | Screen layout for Home, Quests, Story campaign, Character, Rewards, Progress, auth, onboarding, and settings. |
| `src/components/` | Shared UI, the mobile tab bar, and the desktop sidebar. No game rules. |
| `src/locales/` | English and Vietnamese copy. Screens use these keys. |
| `src/i18n/` | i18next setup and the saved language. |
| `src/layout/` | Breakpoints: mobile (&lt;768), tablet, desktop (≥1100). |
| `src/domain/types.ts` | Entities and the closed sets of ids. |
| `src/domain/schemas.ts` | Zod schemas for those entities. |
| `src/domain/catalog/` | Classes, skills, campaign stages, achievements, and the equipment catalog. |
| `src/domain/services/` | Level, rewards, quests, combat, stats, skills, equipment, and achievements. |
| `src/data/supabase/` | Supabase JS client and auth helpers. |
| `src/data/repositories/` | Read and write one table group (including campaign progress). |
| `src/game/bootstrap.ts` | Startup after sign-in. |
| `src/game/commands/` | Write paths: quests, character, shop, skill tree, campaign battle. |
| `src/game/skills/` | Adventure skill unlock sync after level gains. |
| `src/game/streak/` | Daily streak: gift writer, push reminders (expo-notifications), and the X2 Streak hook for items. |
| `src/stores/` | Player, quests, inventory, skills, campaign, achievements, streak, session, auth, notices. |
| `src/theme/` | Visual tokens and font loading. |


## Daily streak

The streak is stored in `streak_states`, with `streak_recoveries` and `streak_gifts` beside it (migration `20261204120000_streak_core.sql`). Commands:

| Command | When |
| --- | --- |
| `loadStreak` | Bootstrap. Replays counting completions the streak has not seen, applies a missed day, schedules reminders. A failure does not block the save. |
| `advanceStreak` | After `completeQuest` when `countsTowardStreak`. A failure leaves the quest reward saved; the next `loadStreak` replays it. |
| `startStreakRecovery`, `completeFitnessRecovery`, `cancelStreakRecovery` | Recovery screen. The ad screen is a demo mock and runs before `startStreakRecovery('ad')`. |
| `claimStreakGift(giftId, open)` | Gift reveal. `open` is supplied by the gacha engine. |
| `setStreakReminder` | Settings. |

Screens read `useStreakStore` and call `selectStreakView(store, gold)` for the status, the next milestone, and the recovery offer with each method's availability. Items provide the X2 Streak chance through `equippedStreakDoubleChances` in `src/game/streak/streakModifiers.ts`.

## Persistence

Postgres tables mirror the former local schema, with `player_id` / `id` = `auth.uid()` and RLS so each account only sees its rows. The shared `items` catalog is readable by every signed-in user. Repositories use `@supabase/supabase-js`; they map snake_case rows into camelCase objects and parse them with Zod.

Catalogs for classes, skills, achievements, system quests, and equipment remain in code. Display names live in the locale files.

`createCharacter` inserts the player row with `id = auth.uid()` and refuses to run when that row already exists. Local SQLite saves are not migrated.

## Consistency

`bootstrapGame` is safe to call more than once after reset. A failed attempt can be retried. Gacha, shop purchases, base quest payouts and milestone grants commit through Postgres RPCs. Other commands can still group sequential writes.

Screens may call `experienceToAdvance`, `getEffectiveStats`, `attributeBreakdown`, and `isSkillAvailable` to display a rule. They must not reimplement it.

## Navigation and presentation

Expo Router owns the routes. The root layout loads fonts, restores the auth session, shows sign-in when needed, runs bootstrap, then mounts the stack. Below 768px the destinations use the bottom tab bar. From 768px a left sidebar stays visible.

Copy goes through i18next. Language is stored in the per-account `settings` table after the character exists.

## Why there is no query library

The working set is one save, already in memory after startup. Commands update the stores when they finish writing, which keeps the screen and the cloud save on the same result.

## Items and gacha integration

Apply `supabase/migrations/20261203090000_items_and_gacha.sql` before serving this client. Inventory rows predating the migration retain their ownership and equipped catalog ids.

| Caller | Contract |
| --- | --- |
| Draw or forge UI | Call `performGacha(requestId, { kind: 'roll' })` or `performGacha(requestId, { kind: 'upgrade', targetId, materialId, targetRarity })`. Generate one UUID per intentional action and reuse it for retries. The response contains the outcome, inventory entry id, catalog id, rarity, stat and percent. |
| Inventory UI | Read `useInventoryStore`. Identify a copy by `entry.id`, equip it with `equipItem(entry.itemId, entry.id)`, and use `equippedEntry(inventory, slot)` for the active copy. |
| Odds and streak consumers | `equippedGachaStats(inventory)` returns capped integer percentages. Pass `luckyRoll` to `gachaOdds` for previews and use `doubleStreak` for the daily streak decision. Postgres resolves actual draws and quest gold. |

Run `psql -v ON_ERROR_STOP=1 -f scripts/check-gacha.sql` on a migrated local Supabase database for the transactional checks. The fixture rolls back.
