/** Reference sections linked from the README, with paths relative to docs/. */
import { commandTable } from "./commands.mjs";
import { table } from "./context.mjs";

const B2_CONSOLE = "https://secure.backblaze.com/b2_buckets.htm";
const RAW_HOST = "https://raw.githubusercontent.com";

function credentials(ctx) {
  return [
    `Open the [Backblaze B2 console](${ctx.link(B2_CONSOLE)}) and create a private bucket.`,
    "Create a `Read and Write` application key restricted to that bucket.",
    "Copy the key when it is created. B2 displays the application key only once.",
    "",
    "Open the repository's `.env` file and fill in these required values:",
    "",
    ...ctx.requiredVars.map(({ name, note }) => `- \`${name}\`: ${note}`),
  ].join("\n");
}

export function deployButton(ctx) {
  if (!ctx.deploys("vercel")) {
    return "_This app does not ship a one-click deploy button._";
  }

  const repoUrl = `https://github.com/${ctx.repo.org}/${ctx.repo.name}`;
  const params = [
    ["repository-url", repoUrl],
    ["project-name", ctx.slug],
    ["repository-name", ctx.slug],
    ["demo-title", ctx.name],
    ["demo-description", ctx.purpose],
  ];

  if (ctx.screenshots.length > 0) {
    params.push([
      "demo-image",
      `${RAW_HOST}/${ctx.repo.org}/${ctx.repo.name}/main/${ctx.screenshots[0].path}`,
    ]);
  }

  params.push(
    ["env", ctx.requiredVars.map((variable) => variable.name).join(",")],
    ["envDescription", "B2 credentials and bucket"],
    ["envLink", `${repoUrl}/blob/main/infra/vercel/README.md`],
  );

  const query = params
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  return `[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?${query})`;
}

const TARGET_LABELS = { vercel: "Vercel", railway: "Railway" };

function deliveryLink(target) {
  return `[${TARGET_LABELS[target]} delivery contract](../infra/${target}/README.md)`;
}

function deployTargets(ctx) {
  const sections = [];

  if (ctx.deploys("vercel")) {
    sections.push([
      "## Vercel",
      "",
      "The web app and API share one project and origin. The web app serves `/` and the API serves `/api`.",
      "",
      deployButton(ctx),
      "",
      `Follow the ${deliveryLink("vercel")} for environment variables, verification, and rollback.`,
    ].join("\n"));
  }

  if (ctx.deploys("railway")) {
    sections.push([
      "## Railway",
      "",
      `Follow the ${deliveryLink("railway")} to deploy the web and API as separate services.`,
    ].join("\n"));
  }

  return sections.join("\n\n") || "This app has no configured deployment targets.";
}

function documentationMap(ctx) {
  return table(["Doc", "Purpose"], [
    ["[AGENTS.md](../AGENTS.md)", "Repository rules and entry point for coding agents"],
    ["[ARCHITECTURE.md](../ARCHITECTURE.md)", "Stack, layering, and data flows"],
    ["[B2 setup](setup-b2.md)", "Bucket, credentials, and browser upload setup"],
    ["[Deployment](deploy.md)", "Supported platforms and delivery contracts"],
    ["[Feature docs](features/)", ctx.features.map((feature) => feature.title).join(", ")],
    ["[Design system](design-system.md)", "Tokens, primitives, loader, and error and empty states"],
    ["[App workflows](app-workflows.md)", "User journeys"],
    ["[Developer commands](dev-workflows.md#commands)", "Command index, engineering workflows, and releases"],
    ["[Verification](verification.md)", "Checks and failure recovery"],
    ["[Frontend conventions](frontend-conventions.md)", "Screens and data fetching"],
    ["[Security](SECURITY.md)", "Security principles"],
    ["[Reliability](RELIABILITY.md)", "Reliability expectations"],
    ["[OpenAPI contract](api/openapi.json)", "Source for the generated API client"],
    ["[Execution plans](exec-plans/)", "Plans, tech debt, and the sample manifest"],
  ]);
}

export const referenceDocs = [
  { file: "docs/setup-b2.md", regions: { "b2-credentials": credentials } },
  {
    file: "docs/dev-workflows.md",
    regions: { "dev-commands": () => table(["Command", "What it does"], commandTable()) },
  },
  { file: "docs/deploy.md", regions: { "deploy-targets": deployTargets } },
  { file: "docs/index.md", regions: { "doc-map": documentationMap } },
];
