<!-- last_verified: 2026-12-14 -->
# Dev Workflows

Engineering workflows for this repo: the command index, the per-task checklists,
and the release process. Two companion docs carry the reference material:

| Read that instead when | Doc |
|---|---|
| A gate failed, or you need what a command actually checks | [verification.md](verification.md) |
| You're building or restyling a screen, or wiring data fetching | [frontend-conventions.md](frontend-conventions.md) |

## Commands

<!-- gen:begin dev-commands -->
| Command | What it does |
| --- | --- |
| `pnpm run setup` | One-time cold start: copy `.env.example` → `.env` (only if missing), install workspace deps, create the backend venv, install locked API deps |
| `pnpm run doctor` | preflight environment check (also runs before pnpm dev) |
| `pnpm dev` | Start frontend + backend (runs the `pnpm run doctor` preflight first) |
| `pnpm dev:web` | frontend only |
| `pnpm dev:api` | backend only |
| `pnpm wait-ready` | Block until the running web + API answer, print one line, exit 0/1: use instead of sleeping before driving the app |
| `pnpm contract:export` | Export the FastAPI OpenAPI contract into `docs/api/openapi.json` |
| `pnpm contract:check` | Verify the exported contract and the generated client routes agree, both ways |
| `pnpm gen:api` | Regenerate the shared types, the client route registry and the query-key factory from the exported contract |
| `pnpm gen:docs` | Regenerate the marker-delimited doc regions from `docs/exec-plans/sample.json` |
| `pnpm gen:check` | Fail if any generated file or doc region is stale (first step of `pnpm verify:web`) |
| `pnpm check:agent-docs` | agent instruction/documentation drift check |
| `pnpm verify` | Credential-free pre-PR suite: runs `check:agent-docs`, `test:scripts`, `verify:api`, then `verify:web` |
| `pnpm verify:api` | backend half of verify (lint, tests, structure) |
| `pnpm verify:web` | frontend half of verify (generator drift, lint, unit tests, typecheck + build) |
| `pnpm verify:full` | `pnpm verify` plus Playwright E2E; needs a live local stack, real `.env`, a free web port, and Chromium |
| `pnpm lint` | frontend lint (eslint) |
| `pnpm typecheck` | frontend TypeScript check without producing a build |
| `pnpm build` | frontend type check + build |
| `pnpm test:web` | frontend unit tests (vitest) |
| `pnpm test:scripts` | Node tests for repository scripts |
| `pnpm lint:api` | backend lint (ruff) |
| `pnpm test:api` | backend tests (pytest) |
| `pnpm test:live:b2` | opt-in real B2 connectivity test (requires explicit flag) |
| `pnpm check:structure` | structural boundary tests |
| `pnpm test:e2e` | this app's own Playwright smoke suite (project: chromium) |
| `pnpm test:verify` | Run throwaway verification specs from `apps/web/e2e/verify/` against the app, with the shared browser fixtures |
<!-- gen:end dev-commands -->

Before the first E2E run, install Chromium with
`pnpm --filter @vibe-coding-starter-kit/web exec playwright install chromium`.

What each gate checks, its prerequisites, and how to recover when one fails:
[verification.md](verification.md).

## Adapt the kit

Choose **Use this template** on GitHub to create a project with its own history.
Clone the new repository and follow the [quick start](../README.md#quick-start).

Follow the [shared scaffolding contract](../AGENTS.md#2-shared-scaffolding-contract)
when adapting the dashboard. To rebrand, set `APP_NAME` and `APP_DESCRIPTION`
in [`app-config.ts`](../apps/web/src/lib/app-config.ts). The page title, sidebar,
and breadcrumb read the app name from there. Update the name, slug, and repo in
[`sample.json`](exec-plans/sample.json) to match, then run `pnpm contract:export`,
`pnpm gen:api`, and `pnpm gen:docs`. Edit that manifest when you change features,
screenshots, or deployment targets.

The generated README sections carry the identity, screenshots, core feature
list, and Vercel deploy button. Keep the **What it looks like** and **Core
Features** headings for tools that read the README. Put app-specific guidance
outside the generated regions.

## Work with a coding agent

Point the agent to [AGENTS.md](../AGENTS.md) for the repository layout, layer
rules, and commands. Tool-specific files point to the same entry point. Keep
feature behavior and conventions in their canonical docs so the agent can find
them from the checkout. See the [architecture](../ARCHITECTURE.md) for the stack,
structured logging, metrics, and the API contract.

If you contribute to the kit, start with the
[pre-commit workflow](verification.md#pre-commit).

## New Feature

- [ ] Read `AGENTS.md` and `ARCHITECTURE.md`
- [ ] Read the relevant feature doc in `docs/features/`
- [ ] For non-trivial changes, create a plan in `docs/exec-plans/active/`
- [ ] Implement the smallest coherent change
- [ ] Add or update tests
- [ ] Run: `pnpm verify`
- [ ] Update docs in the same PR (see AGENTS.md §9)
- [ ] Move plan to `docs/exec-plans/completed/` after validation

## Bugfix

- [ ] Add a failing test that reproduces the bug
- [ ] Confirm the test fails
- [ ] Implement the fix
- [ ] Rerun tests until green
- [ ] Update docs if behavior changed

## Refactor

- [ ] Read `ARCHITECTURE.md`: respect layering rules
- [ ] Ensure structural tests still pass: `pnpm check:structure`
- [ ] No behavior changes without updating feature docs

## Documentation Update

- [ ] Update only the canonical location (see AGENTS.md §9 doc update mapping)
- [ ] Never duplicate content: link instead
- [ ] Update `<!-- last_verified: YYYY-MM-DD -->` header

## Pull Request

- [ ] One coherent change per PR
- [ ] Run `pnpm verify` before submitting
- [ ] Docs updated in the same PR as code changes
- [ ] Only change files relevant to the task: no drive-by improvements

GitHub surfaces this contract automatically through two templates, so reviewers
see it without opening this file:

- `.github/PULL_REQUEST_TEMPLATE.md`: prefills every PR with scope, a
  verification table, skipped-check explanations, UI evidence, docs, and
  risk/rollback.
- `.github/ISSUE_TEMPLATE/coding-agent-handoff.md`: prefills a scoped
  implementation request with the context a coding agent needs.

The templates are prompts for evidence, not a second rulebook: the rules live in
`AGENTS.md` and in this file. Keep them thin and link back here rather than
restating a rule in template prose, where it would be copied verbatim into every
future issue and PR body and could never be corrected retroactively.

### Review ownership

This starter kit has no `CODEOWNERS` file, so GitHub assigns no reviewer
automatically: request one manually. This is the canonical statement of that
status: if `CODEOWNERS` is ever added, update this section, and the templates
that point here stay correct without edits.

## Releases and versioning

Tags follow SemVer (`vMAJOR.MINOR.PATCH`) and mark the states external
documentation points at. A release aggregates many PRs: nothing is versioned
per-PR, and `main` between releases carries no compatibility promise.

The versioned surface is what someone building on this repo actually depends on:
the HTTP API, environment variables, `pnpm` commands, the runtime baseline, the
required setup steps, and the starter contract in [AGENTS.md](../AGENTS.md) §2.

| Bump | The range since the last tag contains |
|------|---------------------------------------|
| **major** | a removed or renamed HTTP route, or a changed request/response shape; a renamed, removed, or newly required env var; a raised minimum runtime (Node, Python, pnpm); a new mandatory setup or deploy step; a renamed or removed `pnpm` command the docs name; a moved or deleted starter-contract piece |
| **minor** | anything purely additive: a new feature, route, optional env var, command, or check |
| **patch** | docs, CI, refactors, and fixes that leave every surface above unchanged |

Highest match wins: one breaking change anywhere in the range makes the whole
release a major.

Cut a release when external documentation is about to be written or refreshed,
and when a breaking change has landed. Classify by reading the range, not the
commit prefixes: a breaking change can land under a `feat:` or `fix:` message:

```bash
git log --oneline <last-tag>..main   # classify against the table above
git tag v1.1.0 && git push origin v1.1.0
gh release create v1.1.0 --generate-notes
```

Auto-generated notes list the PR titles in the range, which is why this repo
keeps no `CHANGELOG.md`. External documentation should name the tag it was
written against and link to it (`.../tree/v1.0.0`), so the code a reader follows
stays fixed even as `main` moves on.
