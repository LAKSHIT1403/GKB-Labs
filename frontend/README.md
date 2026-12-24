# Knowledge Brain

Ask a question, get an answer with its sources, and only ever from documents you're allowed to see.
Next.js app with its own API, backed by Supabase (Postgres).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

It works straight away on built-in demo data, which resets when the server restarts.

## Connect Supabase

1. In your Supabase project, open **SQL Editor**, paste all of `../supabase/setup.sql`, and press **Run**.
2. Go to **Project Settings > API Keys** and copy the **secret** key (`sb_secret_...`).
3. Put it in `.env.local` after `SUPABASE_SECRET_KEY=` (see `.env.example`), then restart the app.
4. Open http://localhost:3000/api/health. It should say `"storage":"supabase"`.

The secret key bypasses row-level security. Keep it on the server and never commit it.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm test` | Answer quality and permission tests |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run db:build` | Regenerate `supabase/setup.sql` after changing the schema or demo data |

## How it fits together

- `app/api`: API routes. Each is wrapped by `lib/server/http.ts` (sign-in check, errors, activity log).
- `lib/server/store.ts`: all data access, with a Supabase and an in-memory version.
- `lib/server/engine.ts`: scoring and answers. Only ever receives permission-filtered documents.
- `lib/server/seed`: demo content.
- `../supabase/schema.sql`: tables, constraints, and `visible_documents()`, the permission boundary.

## Before using real data

- **Sign-in is a demo:** anyone can pick any account, including the admin. Add Google SSO first.
- **Connectors are simulated:** nothing syncs from Slack, Drive, or GitHub yet.
- **Answers are curated text and keyword matching,** not an AI model.
