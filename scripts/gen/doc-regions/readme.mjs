/** Generated README regions for app identity, screenshots, features, and deployment. */
import { deployButton } from "./reference.mjs";

const SIGNUP = "https://www.backblaze.com/sign-up/ai-cloud-storage";

function header(ctx) {
  return [
    `# ${ctx.name}`,
    "",
    `${ctx.tagline} ${ctx.purpose}`,
    "",
    "Built for developers and AI coding agents: the scaffolding, the storage",
    "wiring and the agent-facing docs are already done, so you start on your",
    "app's own features instead of rebuilding the same shell. Storage is",
    `**[Backblaze B2](${ctx.link(SIGNUP)})**, integrated through the S3-compatible API.`,
    "",
    "**What you get out of the box:**",
    `- Full-stack dashboard UI (${ctx.stack.web})`,
    ...ctx.features.map((feature) => `- ${feature.title}: ${feature.summary}`),
    `- Backend with a strict layered architecture and structural tests (${ctx.stack.api})`,
    "- Agent-optimized docs: your AI coding agent can read the repo and start contributing immediately",
  ].join("\n");
}

/**
 * Screenshots and the Vercel callout, when available.
 *
 * An empty `screenshots` array is the scaffolding case: a fresh app has not
 * taken its own screenshots yet and deletes the kit's, and an embed pointing
 * at a deleted PNG fails the doc-link check. So no embeds, no heading, and
 * no `demo-image` on the deploy button.
 */
function screenshots(ctx) {
  const blocks = [];

  if (ctx.screenshots.length > 0) {
    blocks.push("## What it looks like", "");

    for (const shot of ctx.screenshots) {
      blocks.push(shot.caption, "", `![${shot.alt}](${shot.path})`, "");
    }
  }

  if (ctx.deploys("vercel")) {
    blocks.push("> **Deploy your own in one click** → [Deploy to Vercel](#deploy)");
  }

  return blocks.join("\n").trimEnd();
}

function coreFeatures(ctx) {
  return ctx.features
    .map((feature) => `- [${feature.title}](${feature.doc}): ${feature.summary}`)
    .join("\n");
}

export const readmeDoc = {
  file: "README.md",
  regions: {
    "readme-header": header,
    "readme-screenshots": screenshots,
    "readme-core-features": coreFeatures,
    "readme-deploy-button": deployButton,
  },
};
