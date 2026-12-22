# BrickForge

BrickForge is an **AI-assisted, brick-by-brick API builder**. Instead of generating an entire backend in a single prompt, BrickForge lets you compose an endpoint from small, scoped “bricks” (Auth, DB, Service, Logic, Notification) with explicit input/output contracts, then **simulate**, **debug**, and **export** the result.

## What you can do
- **Compose endpoints visually** by stacking bricks (each brick = one responsibility)
- **Generate code per brick** with scoped prompts + schema context
- **Simulate the full flow** with request/response + execution trace logs
- **Inspect simulation history** per endpoint and re-run past payloads

Project pitch & progress reference:
- `details/Idea.pdf`
- `details/Idea_Checklist.md`
- `changelogs.md`

## Tech stack (repo as-is)
- **Frontend**: Next.js (App Router), React, Tailwind, Zustand, React Query, React Flow (`@xyflow/react`)
- **Backend**: Express + TypeScript, Prisma (Postgres), Redis + BullMQ
- **Simulation**: TypeScript transpilation and local VM execution for development, per-brick logs, per-run persistence

## Local development

### Prerequisites
- Node.js **18+**
- A Postgres DB + Redis instance (local or hosted)

### Environment variables
Copy `.env.example` to a root `.env`, then fill in your own credentials and service URLs. Never commit `.env`:

`JWT_SECRET`, `AI_BASE_URL`, and `NEXT_PUBLIC_API_URL` are required. The `NEXT_PUBLIC_` value is sent to browsers, so it must contain only a public API address.

Production code simulation is disabled. Node's `vm` is not a security boundary for untrusted code; run generated code only after moving execution to an isolated service or container with restricted network and filesystem access.

```bash
cp .env.example .env
```

### Install & run

**Backend**

```bash
cd server
npm install
npx prisma generate
npm run dev
```

Backend: `http://localhost:4000` (API base: `[removed-api-default]`)

**Frontend**

```bash
# from repo root
npm install
npm run dev
```

Frontend: `http://localhost:3000`

## Quality gates (zero warnings)

**Frontend**

```bash
npm run lint
npm run build
```

**Backend**

```bash
cd server
npm run lint
npm run build
```

## Simulator (how to test generated bricks)

Open the simulator UI:
- `http://localhost:3000/endpoints/[id]/simulator`

### Run a simulation
- Paste a JSON body in the Request panel
- Click **Run Simulation**
- Inspect:
  - **Response** (status + body)
  - **Execution Trace** (per-brick logs + failures)

### Run example payloads (recommended)
The simulator includes **Examples**:
- Choose an example (or **Auto**, which picks based on the first brick type)
- Click **Load example** (fills the JSON editor), or **Run example** (fills + runs)

Example payloads the sandbox expects (bricks read from `context.req.body`):

```json
{ "input": "hello" }
```

```json
{ "accessToken": "<paste access token>" }
```

```json
{ "endpointId": "<endpoint id>" }
```

## Repo structure

```text
src/        # Next.js frontend
server/     # Express backend
details/    # Idea/prd/docs
```

## Notes
- There is no `npm test` script yet; simulation is the primary verification workflow today.

## Contributing
- PRs welcome. Keep changes small and run the quality gates above.
