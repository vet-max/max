# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Frontend only
npm install
npm run dev           # Vite dev server at http://localhost:3000

# Backend only
cd server && npm install
npm run dev:server    # Express + SQLite at http://localhost:3001

# Both together (from root)
npm run dev:all       # concurrently runs Vite + server

npm run build         # Build frontend to ./build/
```

There is no lint or test script configured.

## Architecture

Single-page React app (Vite + TypeScript) with a companion Express backend for auth and score persistence. All game logic lives in `src/App.tsx`.

**Game mechanics:**
- 3 treasure boxes, one randomly contains treasure
- Opening the treasure box: +$100; opening a skeleton box: -$50
- Game ends when treasure is found or all boxes are opened
- `Box` interface: `{ id, isOpen, hasTreasure }`
- Guest mode: game plays normally, scores are not saved

**Key assets:**
- `src/assets/` — chest images (closed, opened with treasure, opened with skeleton, key)
- `src/audios/` — sound effects (chest open, chest open with evil laugh)

**UI stack:** Tailwind CSS + shadcn/ui components (in `src/components/ui/`) + Radix UI primitives + Framer Motion (`motion/react`) for animations.

**Path alias:** `@` resolves to `src/`.

**Build output:** `./build/` (not the default `dist/`).

## Auth & Backend

The app supports optional sign-in to persist scores. Auth state lives in `src/context/AuthContext.tsx` (JWT stored in `localStorage`). All API calls go through `src/lib/api.ts`, which attaches the token automatically.

The Vite dev server proxies these routes to `http://localhost:3001`:
- `POST /auth/signup` — register, returns `{ token, user }`
- `POST /auth/signin` — login, returns `{ token, user }`
- `POST /api/scores` — save a score (authenticated)
- `GET /api/scores` — fetch score history (authenticated)

**UI components:**
- `src/components/AuthModal.tsx` — sign-in/sign-up dialog (tabbed)
- `src/components/UserHeader.tsx` — shows username / guest label + logout
- `src/components/ScoreHistory.tsx` — lists past scores for the current user

Scores are auto-saved in `App.tsx` via a `useEffect` that fires when `gameEnded` becomes true and the user is authenticated.

## Backend Server (`server/`)

TypeScript Express server run with `tsx`. Uses `sql.js` (pure-JS SQLite, no native build needed). The DB file is written to `server/data/game.db` and is git-ignored.

**Files:**
- `server/index.ts` — Express app, CORS headers, route mounts
- `server/db.ts` — sql.js initialisation, `queryOne` / `queryAll` / `run` helpers, file persistence via `persist()`
- `server/middleware/auth.ts` — JWT `requireAuth` middleware + `JWT_SECRET` export
- `server/routes/auth.ts` — `/signup` and `/signin`
- `server/routes/scores.ts` — `POST /` and `GET /` for `game_scores`

**Schema:**
```sql
users       (id, username UNIQUE, password, created_at)
game_scores (id, user_id → users, score, outcome CHECK IN ('win','loss','tie'), played_at)
```

`JWT_SECRET` defaults to `dev-secret-change-in-production`; override via `JWT_SECRET` env var in production.
