/** The README keeps the app identity, screenshot gallery, and feature list. */
/**
 * Screenshots, and nothing at all when there are none.
 *
 * An empty `screenshots` array is the scaffolding case: a fresh app has not
 * taken its own screenshots yet and deletes the kit's, and an embed pointing
 * at a deleted PNG fails the doc-link check. So no embeds, no heading, and
 * (below) no `demo-image` on the deploy button.
 */
function screenshots(ctx) {
  const blocks = [];

  if (ctx.screenshots.length > 0) {
    blocks.push("## What it looks like", "");

    for (const shot of ctx.screenshots) {
      blocks.push(shot.caption, "", `![${shot.alt}](${shot.path})`, "");
    }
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
    "readme-header": (ctx) => `# ${ctx.name}\n\n${ctx.purpose}`,
    "readme-screenshots": screenshots,
    "readme-core-features": coreFeatures,
  },
};
