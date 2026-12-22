<!--
This file follows the spirit of https://keepachangelog.com/
Dates are YYYY-MM-DD. Versions reflect notable repo milestones.
-->

# BrickForge — Changelog

## Unreleased

### Added
- **Brick-level test runner**: `POST /api/bricks/:id/test` executes a single brick in isolation against a user-supplied payload, returning response + per-brick logs. New **Test** tab in `BrickConfigPanel` with JSON payload editor and result viewer.
- **README**: `@xyflow/react` added to tech stack list.

### Removed
- **Orphan `packages/` scaffold**: stub workspaces (`ai-engine`, `brick-engine`, `exporter`, `schema-validator`, `types`) deleted — no `workspaces` field in root `package.json` and zero imports across `src/` and `server/`. Real logic lives in `server/src/core/brick-runner.ts` and `server/src/services/ai.service.ts`.

### Changed
- **Frontend lint scope**: root ESLint now ignores `server/**` (backend is linted via `server/` scripts).
- **Type safety**: replaced several `any` usages in frontend services/stores with `unknown` and safer error narrowing.
- **Changelog hygiene**: previously-dangling header block now lives under `## Unreleased`.

### Fixed
- **Frontend lint blockers**: resolved `react/no-unescaped-entities` and other errors so `npm run lint` completes successfully.

### Known issues / follow-ups
- **Lint warnings remain** (hooks deps, unused vars, `next/no-img-element`). These don’t currently fail CI locally but are good cleanup targets.
- **Backend lint**: the backend has its own `npm run lint` in `server/` and may still report `no-explicit-any` and other issues until addressed.

## 0.1.0 — 2026-02-25 (MVP complete)

### Added
- **Authentication**: JWT-based auth (access/refresh), registration/login, `/me`, auth middleware.
- **Projects & Endpoints**: CRUD, endpoint duplication, endpoint versioning.
- **Brick system**: CRUD, ordering, intent field, input/output schemas, lock-from-regeneration, brick code version history + compare.
- **AI generation**: scoped prompt builder + Raiden integration; per-brick generation/regeneration.
- **Simulation engine**: VM sandbox execution, TS→JS transpilation, sequential brick execution, per-brick logs, error isolation, persistence.
- **Export system**: Express export, OpenAPI generation, FastAPI export, NestJS export.
- **Queue/Workers**: BullMQ + Redis workers for generate/export/simulate; queue status API.
- **Frontend composer**: React Flow editor, brick cards + config panel, simulator panel, logs viewer, dashboard, auth pages, Zustand stores.

## 0.0.x — 2026-02-18 to 2026-02-19 (Foundations)

### Added
- **Project documentation**: initial comprehensive `README.md` with setup, architecture, and progress tracking.

### Fixed
- **Token handling**: treat `"undefined"`/`"null"` string values as invalid; keep API client token state consistent; cleanup invalid tokens from storage.

