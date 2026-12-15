<!-- last_verified: 2026-12-14 -->
<!-- gen:begin readme-header -->
# Vibe Coding Starter Kit

Stop wiring boilerplate and start building. A well-engineered full-stack foundation (dashboard, drag-and-drop upload and a file browser) with Backblaze B2 storage already wired in, so builders skip the boilerplate loop.

Built for developers and AI coding agents: the scaffolding, the storage
wiring and the agent-facing docs are already done, so you start on your
app's own features instead of rebuilding the same shell. Storage is
**[Backblaze B2](https://www.backblaze.com/sign-up/ai-cloud-storage?utm_source=github&utm_medium=referral&utm_campaign=ai_artifacts&utm_content=b2ai-oss-start)**, integrated through the S3-compatible API.

**What you get out of the box:**
- Full-stack dashboard UI (Next.js 16, React 19, Tailwind v4, shadcn/ui, TanStack Query, Recharts)
- File Upload: drag-and-drop upload with real-time progress
- File Browser: list, preview, download, delete files
- Dashboard: stats cards, upload chart, recent uploads
- Metadata Extraction: image dimensions, EXIF, PDF info, checksums
- Settings: theme plus labelled demo preference fields
- Backend with a strict layered architecture and structural tests (FastAPI, Python 3.12+, boto3, Pydantic v2, Pillow, pypdf)
- Agent-optimized docs: your AI coding agent can read the repo and start contributing immediately
<!-- gen:end readme-header -->

<!-- gen:begin readme-screenshots -->
## What it looks like

**Dashboard**: stats, upload activity, and recent uploads at a glance:

![Dashboard view showing stat cards, upload activity chart, and recent uploads table](docs/images/b2-starterkit-dashboard1.png)

**File browser**: tree view with preview, download, and delete:

![File browser view showing a tree of files with hover actions](docs/images/b2-starterkit-fileview2.png)

> **Deploy your own in one click** → [Deploy to Vercel](#deploy)
<!-- gen:end readme-screenshots -->

## Quick Start

You need Node.js 20+, pnpm 10+, Python 3.12+, and a
[Backblaze B2 account](https://www.backblaze.com/sign-up/ai-cloud-storage?utm_source=github&utm_medium=referral&utm_campaign=ai_artifacts&utm_content=b2ai-oss-start).
Use macOS, Linux, or WSL2 for local development.

1. Clone the kit and install dependencies.

   ```bash
   git clone https://github.com/backblaze-b2-samples/vibe-coding-starter-kit.git
   cd vibe-coding-starter-kit
   pnpm run setup
   ```

   Setup creates `.env` and the API virtual environment if needed and
   installs the locked dependencies. Use `pnpm run setup` so pnpm invokes the
   repository script. You can rerun it with your existing `.env`.

2. Follow the [B2 setup guide](docs/setup-b2.md) to create a private bucket and
   a bucket-scoped application key, then fill in the required values in `.env`.

3. Start the web app and API.

   ```bash
   pnpm dev
   ```

   Open the web URL printed in the terminal, normally `http://localhost:3000`.
   The API normally starts at `http://localhost:8000`, where `/health` reports
   `"status":"healthy"` when it can reach B2. Allow the actual web origin in
   the bucket's CORS settings as described in the setup guide, then upload a
   small `.txt` file. The upload should complete and the file should appear
   under **Files**. From there you can preview or download it.

   A `degraded` health status means the API started but could not reach B2.
   Check the bucket name, region, and key in `.env`. If health is `healthy`
   and the browser upload fails, check the bucket's allowed origin against
   the exact URL you opened, including its port.

4. Delete the test file from **Files** and press **Ctrl+C** in the terminal
   to stop both processes. If you created a disposable bucket and key,
   follow the setup guide to remove them and any retained file versions.

### Start a new project

**Option 1: GitHub Template (recommended)**

Click the green **"Use this template"** button at the top of this repo, name your project, then:

```bash
git clone https://github.com/yourorg/my-cool-app.git
cd my-cool-app
```

**Option 2: Clone and reinitialize**

```bash
git clone https://github.com/backblaze-b2-samples/vibe-coding-starter-kit.git my-cool-app
cd my-cool-app
rm -rf .git
git init
git add .
git commit -m "Initial commit from vibe-coding-starter-kit"
```

Either way you get a clean project with no upstream history: ready to push to your own repo and point your agent at it.

From your new project directory, run `pnpm run setup` and continue at step 2 above.

## Why Backblaze B2?

B2 stores your application's files separately from the web and API processes.
The backend uses the S3-compatible API through `boto3` to sign URLs, and the
browser uploads file bytes directly to B2. This keeps uploads outside the
API's request body and lets the app handle larger files on hosts with smaller
request limits.

This pattern works for apps that accumulate files such as datasets, generated
media, or model artifacts. The app can issue scoped upload and download URLs
while keeping its B2 credentials on the server.

## Building Your App

When you adapt this kit for a new app, keep the shared scaffolding and only swap out what's app-specific:

- **Keep** the UI kit (`apps/web/src/components/ui/` + design tokens in `globals.css` + `/design`).
- **Keep** the File Explorer (`/files`) and Upload (`/upload`) pages and their sidebar nav entries: they're the reusable B2-backed surface.
- **Adapt** the Dashboard (`/`) to your use case: replace the default stats, chart, and recent uploads with metrics that reflect what your app actually does.

Full contract and rationale: [AGENTS.md §2: Shared Scaffolding Contract](AGENTS.md#2-shared-scaffolding-contract).

## Agent-First Architecture

This repo is optimized for coding agents. Use the template, point your agent at it, and start building.

The structure follows the principle that **repository knowledge is the system of record**. Anything an agent can't access in-context doesn't exist, so everything it needs to reason about the codebase is versioned, co-located, and discoverable from the repo itself.

### How it works

**[AGENTS.md](AGENTS.md) is the single source of truth for all coding agents.** Its bounded, agent-sized entry point gives agents the repository layout, architectural invariants, commands, conventions, and pointers to deeper docs. Agent-specific files (CLAUDE.md, GEMINI.md, Copilot instructions, etc.) are thin pointers back to AGENTS.md.

**Architecture is enforced mechanically, not by convention.** Layering rules, import boundaries, backend application Python file-size limits, and SDK containment are verified by structural tests and lints that run on every change. When rules are enforceable by code, agents follow them reliably.

**The knowledge base is structured for progressive disclosure:**

```
AGENTS.md              Single source of truth: layout, invariants, commands, conventions
ARCHITECTURE.md        System layout, layering rules, data flows
docs/
  features/            Feature docs (inputs, outputs, flows, edge cases)
  app-workflows.md     User journeys
  dev-workflows.md     Engineering workflows, command index, releases
  verification.md      What each gate checks, and failure recovery
  frontend-conventions.md  Frontend conventions and data fetching
  SECURITY.md          Security principles
  RELIABILITY.md       Reliability expectations
  exec-plans/          Execution plans and tech debt tracker
```

### Key design decisions

| Principle | Implementation |
|-----------|---------------|
| Give agents a single source of truth | AGENTS.md: bounded layout, invariants, commands, conventions |
| Enforce invariants mechanically | Structural tests + ruff + ESLint verify boundaries |
| DRY documentation | Each fact lives in one place; no redundant files to drift |
| Strict layered architecture | `types -> config -> repo -> service -> runtime`, enforced by tests |
| Prefer boring, composable libraries | stdlib logging over frameworks, Pydantic over ad-hoc validation |
| Contain external SDKs | `boto3` only in `repo/` layer: verified by structural test |
| Keep files agent-sized | 300-line limit for backend app Python, enforced by test |
| Docs updated with code | Same-PR requirement prevents documentation rot |
| Structured observability | JSON logging, `/metrics` endpoint, request tracing |

This approach draws from [OpenAI's experience building with Codex](https://openai.com/index/harness-engineering/): agents work best in environments with strict boundaries, predictable structure, and progressive context disclosure.

## Core Features

<!-- gen:begin readme-core-features -->
- [File Upload](docs/features/file-upload.md): drag-and-drop upload with real-time progress
- [File Browser](docs/features/file-browser.md): list, preview, download, delete files
- [Dashboard](docs/features/dashboard.md): stats cards, upload chart, recent uploads
- [Metadata Extraction](docs/features/metadata-extraction.md): image dimensions, EXIF, PDF info, checksums
- [Settings](docs/features/settings.md): theme plus labelled demo preference fields
<!-- gen:end readme-core-features -->
- [Design System](docs/design-system.md): tokens, primitives, AI elements, the blaze generating loader, and inline `ErrorState` / `EmptyState` patterns. Live preview at `/design`.
- Inline error handling: fetch failures surface *what's wrong* (API offline, 401, 5xx) and offer a Retry, instead of silently rendering empty state.
- Single-source config: one `.env` at the repo root powers both API and web app, validated at startup so misconfig fails fast with a readable message.
- Centralized data layer: every fetch goes through TanStack Query hooks in `apps/web/src/lib/queries.ts`; cache invalidation is one call after a mutation. The types, route registry and query keys underneath are generated from the API contract by `pnpm gen:api`, so the client cannot drift from the backend.
- Structural tests: verify layering rules, import boundaries, SDK containment, and backend application Python file-size limits
- Structured JSON logging: every request traced with `request_id` and timing
- `/health` endpoint: B2 connectivity check
- `/metrics` endpoint: Prometheus-format counters (request count, latency, uploads)
- `/docs` + `/redoc`: auto-generated interactive API docs (toggle off in prod with `ENABLE_DOCS=false`)
- Per-IP rate limiting and magic-byte upload validation: see [SECURITY.md](docs/SECURITY.md)

## Tech Stack

- TypeScript, Next.js 16, React 19, Tailwind v4, shadcn/ui, Recharts
- TanStack Query: caching, dedup, retry, stale-while-revalidate for every fetch
- Python 3.12+, FastAPI, boto3, Pydantic v2, Pillow, pypdf
- Backblaze B2 (S3-compatible object storage)
- pnpm workspaces (monorepo)

## When to use it

Use the kit when your application needs a dashboard and B2-backed file
management. Keep the shared UI kit, Upload, and Files screens, and adapt the
dashboard to your application's own metrics. The
[shared scaffolding contract](AGENTS.md#2-shared-scaffolding-contract)
covers what to preserve.

Use a dedicated bucket for experiments. The file browser can list and delete
objects accessible to the configured B2 key.

The starter API has bucket-wide access and ships without authentication,
user accounts, tenant isolation, or billing. Keep the local instance private.
Before exposing an adapted app, add access controls and validate the security,
capacity, and operations your users need.

## Deploy

See the [deployment guide](docs/deploy.md) for configuration and verification.

<!-- gen:begin readme-deploy-button -->
[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbackblaze-b2-samples%2Fvibe-coding-starter-kit&project-name=vibe-coding-starter-kit&repository-name=vibe-coding-starter-kit&demo-title=Vibe%20Coding%20Starter%20Kit&demo-description=A%20well-engineered%20full-stack%20foundation%20(dashboard%2C%20drag-and-drop%20upload%20and%20a%20file%20browser)%20with%20Backblaze%20B2%20storage%20already%20wired%20in%2C%20so%20builders%20skip%20the%20boilerplate%20loop.&demo-image=https%3A%2F%2Fraw.githubusercontent.com%2Fbackblaze-b2-samples%2Fvibe-coding-starter-kit%2Fmain%2Fdocs%2Fimages%2Fb2-starterkit-dashboard1.png&env=B2_APPLICATION_KEY_ID%2CB2_APPLICATION_KEY%2CB2_BUCKET_NAME%2CB2_REGION&envDescription=B2%20credentials%20and%20bucket&envLink=https%3A%2F%2Fgithub.com%2Fbackblaze-b2-samples%2Fvibe-coding-starter-kit%2Fblob%2Fmain%2Finfra%2Fvercel%2FREADME.md)
<!-- gen:end readme-deploy-button -->

## FAQ

**What if setup or startup fails?** Run `pnpm run doctor` to check the runtime
versions, virtual environment, environment variables, and ports.

**How do I explore the API?** Open `/docs` on the local API for Swagger UI or
`/redoc` for the reference. The checked-in contract describes your local API.

**How do I rebrand the kit?** Update the app configuration and sample manifest
together. Follow the [adaptation guide](docs/dev-workflows.md#adapt-the-kit).

**How do I run the tests?** Run `pnpm verify` after setup. The suite runs
without B2 credentials or a browser.

## Contributing

Start with [AGENTS.md](AGENTS.md). It's the map: everything else is discoverable from there.

## Documentation and license

[Documentation index](docs/index.md) · [MIT License](LICENSE)

## Related projects

**Claude Agent B2 Skill**: manage Backblaze B2 from your terminal using natural language (list/search, audits, stale or large file detection, security checks, safe cleanup). Repo: [claude-skill-b2-cloud-storage](https://github.com/backblaze-b2-samples/claude-skill-b2-cloud-storage).
