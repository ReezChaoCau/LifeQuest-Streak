# LifeQuest

**LifeQuest** is a fantasy RPG for real-life effort. Turn daily activities into quests, keep your streak, and spend earned gold on gear as you level up a character and explore the story campaign. Progress is saved to your account with Supabase.

[Open the web demo](https://lifequest.hieuds.com/)

## Screenshots

![LifeQuest desktop sign-in in the Original theme](docs/screenshots/sign-in.png)

Mobile web screenshots in the Original theme with sample game data:

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/home.png" alt="LifeQuest Home" width="280" /><br/><sub>Home</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/quests.png" alt="LifeQuest Quests" width="280" /><br/><sub>Quests</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/character.png" alt="LifeQuest Character" width="280" /><br/><sub>Character</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/progress.png" alt="LifeQuest Progress" width="280" /><br/><sub>Progress</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/gacha-current.png" alt="Gear Draw with one, five, and ten draw choices" width="280" /><br/><sub>Gear Draw: ×1 / ×5 / ×10 and odds</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/inventory-current.png" alt="Inventory with rarity sorting, filters, and individual gear effects" width="280" /><br/><sub>Inventory: gear bag and individual effects</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/upgrade-current.png" alt="Dedicated upgrade screen showing matching duplicate gear" width="280" /><br/><sub>Upgrade: choose matching copies</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/gacha-legendary.png" alt="Legendary Astral Mantle reveal after opening a draw" width="280" /><br/><sub>Legendary draw reveal</sub></td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/screenshots/streak-ranks.png" alt="100-day streak with Sapphire Flame rank and daily status" width="280" /><br/><sub>Streak: ranked flame and daily status</sub></td>
    <td align="center" width="50%"><img src="docs/screenshots/appearance.png" alt="Three themes in Settings under Appearance" width="280" /><br/><sub>Settings → Appearance</sub></td>
  </tr>
</table>

The screenshots use sample game data. See the [streak milestones](docs/screenshots/streak.png), [draw reveal](docs/screenshots/gacha-legendary.png), and [upgrade preview](docs/screenshots/upgrade.png) for additional states.

![Desktop inventory with an even item grid and a sticky details panel](docs/screenshots/inventory-desktop.png)

## Features

- **Accounts** — email sign-in / sign-up; one character save per account
- **Character creation** — Warrior, Mage, Assassin, Ranger
- **Quests** — Daily, Weekly, Side, Main Story (chapters lock until the previous one is done), and custom quests
- **Story campaign** — 5 chapters of turn combat (Attack / Skill / Run) with equipped active skills
- **Skill tree** — One branching tree per class: passive / active / attribute nodes; adventure skills unlock by level; +2 skill points per level; max rank 5; up to 5 actives equipped
- **Progression** — EXP, gold, levels, attribute points, passive quest bonuses
- **Equipment & gacha** — buy or draw gear in five rarities. Equip individual copies for Coin Boost, Lucky Roll, or Double Streak. Draw 1, 5, or 10 copies and inspect every result in the reveal. Sort and filter the gear bag, and preview equipment bonuses before a swap. In Upgrade, select a base and up to four matching copies; added materials and repeated failed attempts improve the chance of promotion, subject to a cap. Every rarity can roll a second effect, with chances rising from 5% for Common to 80% for Legendary.
- **Draw reveal** — break the seal to reveal the item. Higher rarities add brighter effects, and Legendary items get a light sweep.
- **Daily streaks** — finish a system daily quest to keep the streak. Milestones at 1, 3, 7, 14, 30, 60, 90, and 100, then every 10 days, award gear and bonus draws. Eligible broken streaks can be recovered through a fitness challenge, demo ad, or Recovery Shield. The flame has 12 visual ranks from Spark to Eternal, including crowned tiers at 365, 500, and 730 days. Its appearance changes with streak length, and an at-risk flame shrinks during the day.
- **Achievements** — unlock milestones and collect their one-time rewards.
- **Activity overview** — daily/weekly summary and calendar
- **Localization** — English and Vietnamese
- **Appearance** — Sign-in and sign-up always use Original (dark and gold). Original is also the default in the game. After signing in, open **Settings → Appearance** to choose Original, Light (blue and white), or Arcade (purple and coral). The game theme is saved on the device.
- **Streak recap** — at 30 and 60 days, then every 100 days, a shareable progress card can be saved or shared as a PNG.
- **Reminders** — opt-in web streak reminders at a chosen time while the browser tab stays open.
- **Responsive UI** — mobile tab bar (&lt;768px), tablet/desktop sidebar + two-column layouts
- **Platforms** — Web, Android (EAS APK), iOS (Expo)

## Tech stack

| Layer | Technology |
| --- | --- |
| App | Expo SDK 58, React Native 0.88, React 19 |
| Language | TypeScript (strict) |
| Routing | Expo Router (file-based) |
| State | Zustand |
| Auth & DB | Supabase Auth + Postgres (RLS per account) |
| Validation | Zod |
| i18n | i18next / react-i18next |
| Motion | Reanimated + Gesture Handler |
| Android builds | EAS Build (APK preview profile) |

## Project structure

```text
app/                      Expo Router routes
  (tabs)/                 Home, Quests, Story, Character, Rewards, Progress
  campaign/battle.tsx     Campaign battle screen
  character/skills.tsx    Skill tree screen
  gacha.tsx               Draw gear and view rarity odds
  upgrade.tsx             Upgrade a rolled piece with duplicates
  inventory.tsx           Equipment, owned copies, and upgrades
  streak.tsx              Streak status, recovery, and milestone gifts
  quest/                  Quest detail / edit / board
  onboarding.tsx
  settings.tsx
src/
  features/               Screen UI by destination
    auth/                 Sign-in / sign-up
    campaign/             Story road + battle
    character/            Profile, loadout, skill tree, attributes
    quests/               Log, story board, board, forms
    home/ progress/ …     Other tabs
  domain/                 Pure rules & catalogs (no I/O)
    catalog/              Classes, skills, campaign, items, system quests
    services/             Level, combat, skills, quests, stats, …
  data/                   Supabase client + repositories
    supabase/             createClient, requireUserId
    repositories/         players, characters, quests, …
  game/                   Commands + bootstrap (write path)
    commands/             completeQuest, campaign, skills, …
    skills/               Adventure unlock sync
  stores/                 Zustand (hydrated after sign-in)
  components/             Shared UI, tab bar, sidebar
  locales/                en / vi
  layout/                 Breakpoints (mobile / tablet / desktop)
  theme/                  Tokens, fonts, typography
docs/                     Product, rules, architecture, Android, screenshots, hackathon notes
supabase/migrations/      Postgres schema, RLS, gacha, and streak integrations
scripts/                  Game-rule and SQL integration checks
```

Writes go: **Screen → game command → domain service → repository (Supabase) → Zustand**. Screens read stores only.

## Requirements

- **Node.js** 20+ (Demo v1 verified on Node.js 22)
- **npm** (ships with Node)
- A Supabase project with the LifeQuest schema applied (see [Own Supabase project](#own-supabase-project) below). The app also ships hardcoded defaults for the shared demo project if you leave `.env` empty.
- Optional: Expo Go / Android emulator / iOS Simulator for native targets
- Optional: Expo account + EAS CLI for Android APK cloud builds

## Getting started

```bash
git clone https://github.com/ReezChaoCau/LifeQuest-Streak.git
cd LifeQuest-Streak
cp .env.example .env
# For your own backend: set EXPO_PUBLIC_SUPABASE_URL + EXPO_PUBLIC_SUPABASE_ANON_KEY
# (and finish Own Supabase project steps first)
npm ci
```

### Own Supabase project

API keys alone are **not** enough. A fresh project needs schema, RLS, the item catalog seed, and email auth that can sign in without SMTP (this demo does not send confirmation mail).

1. Create a project at [supabase.com](https://supabase.com) (any region).
2. Open **SQL Editor** and run the migration files **in order**:
   - [`supabase/migrations/20261130104207_lifequest_initial_schema.sql`](supabase/migrations/20261130104207_lifequest_initial_schema.sql) — tables, indexes, RLS, grants, item seed
   - [`supabase/migrations/20261130104936_auto_confirm_email_on_signup.sql`](supabase/migrations/20261130104936_auto_confirm_email_on_signup.sql) — confirm email on signup (no SMTP)
   - [Items and gacha migration](supabase/migrations/20261203090000_items_and_gacha.sql) — rolled copies, equipment bonuses, upgrades, and quest payouts
   - [Streak core migration](supabase/migrations/20261204120000_streak_core.sql) — daily streaks, recovery, and milestone gifts
   - [Streak and gacha integration](supabase/migrations/20261204130000_integrate_streak_gacha.sql) — gift claims, bonus draws, and atomic streak recovery
   - [Gear Workshop](supabase/migrations/20261204210000_gear_workshop.sql) — batch draws, multiple upgrade materials, second gear effects, and revised streak gifts
   - [Upgrade failure protection](supabase/migrations/20261204223000_upgrade_failure_protection.sql) — improved upgrade odds after repeated failures
   - [Second-effect chances](supabase/migrations/20261204224500_secondary_effect_chances.sql) — rarity-based chance for a second effect on every rolled rarity
   - [Recurring streak gifts](supabase/migrations/20261205001000_streak_gifts_every_ten_days.sql) — days 1, 3, 7, 14, 30, 60, 90, 100 and every 10 days thereafter
3. **Auth (choose one):**
   - Keep the auto-confirm trigger from step 2, **or**
   - Dashboard → **Authentication** → **Providers** → **Email** → turn **Confirm email** off (and you can skip the second migration).
4. Copy keys from **Project Settings → API**:
   - Project URL → `EXPO_PUBLIC_SUPABASE_URL`
   - `anon` / publishable key → `EXPO_PUBLIC_SUPABASE_ANON_KEY`
5. Put them in `.env` (never commit the real `.env`; never put the `service_role` key in the app).
6. Run `npm ci` and start the app. Sign up and complete onboarding to create a player save.

What you get after the SQL:

| Piece | Purpose |
| --- | --- |
| Tables | `players`, `characters`, quests / occurrences / completions, `items`, inventory / equipment, skills, achievements, campaign, `settings` |
| RLS | Each signed-in user only reads/writes rows where `player_id` / `id` = `auth.uid()`; `items` is read-only for all authenticated users |
| Seed | Equipment catalog (IDs match `src/domain/catalog/items.ts`) |

Optional CLI path (same SQL): install [Supabase CLI](https://supabase.com/docs/guides/cli), `supabase link --project-ref <ref>`, then `supabase db push`.

### Run on web (recommended for quick demo)

```bash
npx expo start --web --port 8090
```

Open [http://localhost:8090](http://localhost:8090). Resize the window to check mobile vs desktop layout (sidebar from 768px).

Or:

```bash
npm run web
npm start
```

### Update an existing web deployment

Pull the latest changes from `main` and run `npm run build:web` with the deployment's existing Supabase settings. Publish the contents of `dist/` to the web server's document root.

### Run on Android / iOS (dev)

```bash
npm run android
npm run ios
```

First launch asks you to **sign in or create an account**. A new account goes through onboarding; an existing cloud save opens on Home.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Expo dev server |
| `npm run web` | Start web target |
| `npm run android` | Start Android |
| `npm run ios` | Start iOS |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run build:web` | Export the static web build to `dist/` |
| `npx tsx scripts/check-game-rules.ts` | Domain / game-rule checks |
| `npm run build:android:apk` | EAS cloud APK (`preview` profile) |
| `npm run build:android:status` | List recent EAS Android builds |

## Android APK

Package ID: `com.reezchao.lifequest`

```bash
npx eas-cli login
npx eas-cli build:configure   # first time only
npm run build:android:apk
```

Full steps: [docs/ANDROID_BUILD.md](docs/ANDROID_BUILD.md).

## Project docs

- [Product scope](docs/PRODUCT_SPEC.md)
- [Game rules](docs/GAME_RULES.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Android build](docs/ANDROID_BUILD.md)
- [Hackathon 6/12 team notes](docs/hackathon/HACKATHON_6_12.md)
- [Business model & marketing notes](docs/hackathon/AI_SPINOFF_KINH_DOANH_TRUYEN_THONG.md)
- [Supabase migrations](supabase/migrations/)
- [Agent / contributor guide](Agent.md)

## Save data

- Sign in / sign up with email (Supabase Auth)
- Game rows live in Postgres with RLS (`auth.uid()` = `player_id`)
- One character save per account; old local SQLite saves are **not** migrated
- Env: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example` and [Own Supabase project](#own-supabase-project))
- Sign out from Settings; the next launch returns to the auth screen
- Shared demo dashboard (optional): [LifeQuest on Supabase](https://supabase.com/dashboard/project/gnzpslrjtdqrktpdcwec)

## License

See [LICENSE](LICENSE) for the included license notice.
