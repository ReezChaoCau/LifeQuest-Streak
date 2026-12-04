# Environment

## Repository

- GitHub: `ReezChaoCau/LifeQuest-Streak` (private)
- Branch: `main`
- Base: original LifeQuest repo, imported as a single initial commit

## Expo / EAS

- Expo account: `reezchaocau`
- EAS project: `@reezchaocau/lifequest-streak`
- Project ID: `d9df261a-df50-404d-a674-b0159791cd61`
- Android package: `com.reezchao.lifequest`
- Build profiles live in `eas.json` (`preview` produces an APK)

## Supabase

- Project ref: `zbwekknpktkwqmeexjau`
- URL: `https://zbwekknpktkwqmeexjau.supabase.co`
- Region: `ap-northeast-1` (Tokyo; the dashboard's "Auto" chose it)
- Client keys live in `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`) and are not committed.

### Applying migrations

Direct Postgres (`db.<ref>.supabase.co`) is IPv6-only, which fails on IPv4-only networks. Use the IPv4 pooler:

```bash
npx supabase db push \
  --db-url "postgresql://postgres.zbwekknpktkwqmeexjau:<db-password>@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres" \
  --yes
```

Alternatively, run the unapplied files in `supabase/migrations/` in order in the dashboard SQL Editor.
For deployments already running the items/gacha branch, apply
`20261204120000_streak_core.sql` followed by `20261204130000_integrate_streak_gacha.sql`
before publishing the merged web build. Keep the existing deployment's Supabase project and client key.

`supabase/.temp/` is local CLI state and is gitignored.

### Auth

`20261130104936_auto_confirm_email_on_signup.sql` installs a trigger that confirms new users so the demo can sign in without SMTP. For production, remove that trigger, enable **Authentication → Providers → Email → Confirm email**, and configure SMTP.

## Local development

```bash
npm ci
cp .env.example .env   # fill in the project URL + anon/publishable key
npm run web            # http://localhost:8081
```

Checks:

```bash
npm run typecheck
npx tsx scripts/check-game-rules.ts
```

Docker is not installed on this machine, so `supabase start` (local stack) is not available; use the hosted project.
