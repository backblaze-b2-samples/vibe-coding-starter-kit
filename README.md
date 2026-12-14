<!-- last_verified: 2026-12-14 -->
<!-- gen:begin readme-header -->
# Vibe Coding Starter Kit

The Vibe Coding Starter Kit is a full-stack template for building apps with a dashboard, drag-and-drop file uploads, and a file browser backed by Backblaze B2.
<!-- gen:end readme-header -->

You get a Next.js frontend, a FastAPI backend, and a working file-management
flow. Upload a file to your own bucket, browse it, preview or download it, and
see the upload activity on the dashboard. The kit also includes a reusable
design system, a checked OpenAPI contract, and tests that enforce the backend
layer boundaries. Start with [AGENTS.md](AGENTS.md) when working with a coding
agent.

<!-- gen:begin readme-screenshots -->
## What it looks like

**Dashboard**: stats, upload activity, and recent uploads at a glance:

![Dashboard view showing stat cards, upload activity chart, and recent uploads table](docs/images/b2-starterkit-dashboard1.png)

**File browser**: tree view with preview, download, and delete:

![File browser view showing a tree of files with hover actions](docs/images/b2-starterkit-fileview2.png)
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

## Why Backblaze B2?

B2 stores your application's files separately from the web and API processes.
The backend uses the S3-compatible API through `boto3` to sign URLs, and the
browser uploads file bytes directly to B2. This keeps uploads outside the
API's request body and lets the app handle larger files on hosts with smaller
request limits.

This pattern works for apps that accumulate files such as datasets, generated
media, or model artifacts. The app can issue scoped upload and download URLs
while keeping its B2 credentials on the server.

## Core Features

<!-- gen:begin readme-core-features -->
- [File Upload](docs/features/file-upload.md): drag-and-drop upload with real-time progress
- [File Browser](docs/features/file-browser.md): list, preview, download, delete files
- [Dashboard](docs/features/dashboard.md): stats cards, upload chart, recent uploads
- [Metadata Extraction](docs/features/metadata-extraction.md): image dimensions, EXIF, PDF info, checksums
- [Settings](docs/features/settings.md): theme plus labelled demo preference fields
<!-- gen:end readme-core-features -->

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

## FAQ

**What if setup or startup fails?** Run `pnpm run doctor` to check the runtime
versions, virtual environment, environment variables, and ports.

**How do I explore the API?** Open `/docs` on the local API for Swagger UI or
`/redoc` for the reference. The checked-in contract describes your local API.

**How do I rebrand the kit?** Update the app configuration and sample manifest
together. Follow the [adaptation guide](docs/dev-workflows.md#adapt-the-kit).

**How do I run the tests?** Run `pnpm verify` after setup. The suite runs
without B2 credentials or a browser.

## Documentation and license

[Documentation index](docs/index.md) · [MIT License](LICENSE)
