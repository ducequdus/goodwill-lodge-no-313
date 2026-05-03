# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
This project is a complete, production-ready website and content management system for
**Goodwill Lodge No. 313, F&AM, Prince Hall Affiliated, Ferris, Texas**.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 (port 8080)
- **Frontend**: React + Vite (port 5173)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod v3 (use `import { z } from "zod"` — NOT `"zod/v4"` in frontend form files; `@hookform/resolvers` requires v3 API)
- **API codegen**: Orval (from OpenAPI spec in `lib/api-spec/`)
- **Build**: esbuild (CJS bundle for server)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

- **`artifacts/goodwill-lodge`** — React/Vite public website + admin dashboard + members portal
  - Public site: Home, About, History, PrinceHall, Officers, Events, Gallery, Community/Outreach, Membership, Contact
  - Auth: Login (`/login`), Register (`/register`)
  - Admin (`/admin/*`): Dashboard, Lodge Settings, Pages, Officers, Past Masters, Events, Gallery, Outreach, Inquiries, Messages, Users, Announcements, Documents, Audit Logs, AI (Deuce)
  - Members (`/members/*`): Dashboard, Announcements, Events, Documents, AI (Deuce), Profile
- **`artifacts/api-server`** — Express REST API server (port 8080, proxied at `/api`)

## Database Seed

Admin login: `admin@goodwilllodge313.org` / `Admin@313!` (role: `super_admin`)
Seeded: lodge settings, admin user, 7 officers, 2 past masters, 1 event, static pages

## Roles (10)

`super_admin`, `lodge_admin`, `worshipful_master`, `senior_warden`, `junior_warden`,
`secretary`, `treasurer`, `officer`, `content_editor`, `member`

## Important Notes

- Frontend dev script uses `< /dev/null` stdin redirect (required for workflow runner): `"dev": "vite --config vite.config.ts --host 0.0.0.0 < /dev/null"`
- `vite-plugin-dev-banner` removed (caused immediate exit)
- Generated API hooks follow `(params?, options?)` signature — never pass `params` or `query` nested inside the first arg
- `lib/api-zod/src/index.ts` must ONLY contain `export * from "./generated/api";`
- 401 from `/api/auth/me` on page load is normal (AuthContext unauthenticated check)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
