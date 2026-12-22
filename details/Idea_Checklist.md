## BrickForge — `Idea.pdf` Progress Checklist

Source: `details/Idea.pdf` (Product Collaboration Pitch Document)

Legend:
- **Done**: Implemented + verified working end-to-end in this repo
- **Partial**: Some pieces exist; not fully productized or not fully verified
- **Not done**: Not present or not evidenced in codebase/tests

---

## Core promise: build APIs brick-by-brick with reliable AI

- **Brick model (endpoint = wall, bricks = steps)**: **Done**
  - **Backend**: bricks persisted + ordered execution via simulation
    - `server/src/modules/bricks/*`
    - `server/prisma/schema.prisma` (`Brick`, `Endpoint`)
  - **Frontend**: editor UI exists
    - `src/app/endpoints/[id]/page.tsx`
    - `src/components/brick/*`

- **Each brick has intent + prompt + input/output contracts + generated code**: **Done**
  - Intent/schema/code persisted: `server/prisma/schema.prisma` (`intent`, `inputSchema`, `outputSchema`, `aiPrompt`, `generatedCode`)
  - Brick config panel: `src/components/brick/BrickConfigPanel.tsx`

- **Scoped AI prompt runner (per-brick isolation)**: **Done**
  - `server/src/modules/bricks/bricks.service.ts` (generation constraints reference `context.req.body`, `res.json`, `fetch`)
  - `server/src/services/ai.service.ts`

---

## Simulation & debugging (pitch explicitly calls this out)

- **Simulate full endpoint flow**: **Done**
  - API: `POST /api/simulation/run`
    - `server/src/modules/simulation/simulation.routes.ts`
    - `server/src/modules/simulation/simulation.service.ts`

- **Execution trace logs across bricks**: **Done**
  - Logs captured from sandboxed `console.log/error`
    - `server/src/core/brick-runner.ts`
  - UI log viewer:
    - `src/components/brick/BrickLogs.tsx`

- **Failure isolation per brick**: **Done**
  - Simulation stops on first error and reports brick id/type in logs
  - Verified with negative tests (disallowed `require`, timeout).

- **Sandbox safety**: **Done**
  - Disallowed module import is blocked (allowlist only)
  - Infinite loop times out with message `Brick timed out after 3000ms`
  - `server/src/core/brick-runner.ts`

- **Simulation history persisted**: **Done**
  - API: `GET /api/simulation/history/:endpointId`
  - DB: `Simulation` model in `server/prisma/schema.prisma`
  - UI: history tab wired
    - `src/app/endpoints/[id]/simulator/page.tsx`

---

## Brick types referenced in the pitch (DB/Auth/Service/Logic/Notification)

Important nuance: brick *types* exist, but “what they do” depends on the generated code template.

- **Logic brick**: **Done**
  - Verified via simulation (happy path + throw + timeout).

- **Service brick** (external/internal HTTP calls): **Done (via simulation)**
  - Verified via simulation using `fetch` inside brick code.

- **Auth brick** (JWT/session validation): **Done (via simulation)**
  - Verified via simulation by calling `/api/auth/me` with a token.

- **DB brick** (CRUD/schema-aware): **Partial**
  - Type exists and can run code.
  - Verified “DB effect” via simulation by calling backend APIs that write to DB (e.g. create project).
  - Not yet a first-class “schema-aware DB brick” template with direct DB access in sandbox (which would be higher risk).

- **Notification brick** (Email/Slack/SMS): **Partial**
  - Type exists and can run code.
  - No verified real integration shown in this repo; can be implemented as a `fetch` to a webhook.

---

## “Test each brick individually”

- **Brick-level testing**: **Done**
  - Dedicated endpoint `POST /api/bricks/:id/test` runs a single brick in isolation against a user-supplied payload.
    - `server/src/modules/bricks/bricks.routes.ts`
    - `server/src/modules/bricks/bricks.controller.ts` (`test`)
    - `server/src/modules/bricks/bricks.service.ts` (`testRun`)
  - UI: **Test** tab in `BrickConfigPanel` with JSON payload editor, run button, response + per-brick logs.
    - `src/components/brick/BrickConfigPanel.tsx`
  - No automated test suite (`npm test`) yet — separate concern from in-app brick testing.

---

## Items mentioned/implied in pitch that are not evidenced as implemented

- **Real-time collaboration**: **Not done** (no evidence of websockets/CRDT/collab layer in inspected files)
- **Marketplace ecosystem**: **Not done**
- **Team collaboration / workspaces**: **Not done**

---

## Verification notes (what we actually ran)

- Lint: `npm run lint` (root) and `cd server && npm run lint` both configured for **zero warnings**.
- Runtime smoke tests:
  - Created endpoints + bricks and ran simulations for LOGIC, AUTH, SERVICE, DB (API-backed) types.
  - Verified history returns persisted runs.

