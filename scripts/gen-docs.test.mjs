import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const movedRegions = {
  "docs/setup-b2.md": "b2-credentials",
  "docs/dev-workflows.md": "dev-commands",
  "docs/deploy.md": "deploy-targets",
  "docs/index.md": "doc-map",
};

function fixture(t) {
  const scratch = join(root, "test-results");
  mkdirSync(scratch, { recursive: true });
  const dir = mkdtempSync(join(scratch, "gen-docs-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));

  for (const path of [
    "AGENTS.md", "ARCHITECTURE.md", "README.md", "package.json", "scripts",
    "apps/web/src/lib/app-config.ts", "services/api/app/repo/b2_client.py",
    "docs", "infra/vercel/README.md", "infra/railway/README.md",
    ".github/workflows/ci.yml",
  ]) {
    const destination = join(dir, path);
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(join(root, path), destination, { recursive: true });
  }

  const manifestPath = join(dir, "docs/exec-plans/sample.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  manifest.tagline = "Build your next app.";
  manifest.purpose = "A sample application backed by B2.";
  manifest.deployment_targets = ["vercel", "railway"];
  manifest.screenshots = [{ path: "docs/fixture.png", alt: "Example screen", caption: "Example" }];
  manifest.env_vars.push({ name: "FIXTURE_BUCKET", required: true, secret: false, note: "Example bucket" });
  writeFileSync(join(dir, "docs/fixture.png"), "");
  writeFileSync(manifestPath, JSON.stringify(manifest));

  return {
    read: (path) => readFileSync(join(dir, path), "utf8"),
    write: (path, contents) => writeFileSync(join(dir, path), contents),
    run(script, ...args) {
      const result = spawnSync(process.execPath, [`scripts/${script}.mjs`, ...args], {
        cwd: dir,
        encoding: "utf8",
      });
      assert.ifError(result.error);
      return result;
    },
  };
}

function succeeds(result) {
  assert.equal(result.status, 0, result.stderr);
}

test("generation restores the manifest-backed README introduction and keeps reference material in docs", (t) => {
  const kit = fixture(t);
  succeeds(kit.run("gen-docs"));

  const readme = kit.read("README.md");
  assert.deepEqual(
    Array.from(readme.matchAll(/^<!-- gen:begin (\S+) -->$/gm), ([, region]) => region),
    ["readme-header", "readme-screenshots", "readme-core-features", "readme-deploy-button"],
  );
  assert.match(readme, /^## What it looks like\n[\s\S]*!\[Example screen\]\(docs\/fixture\.png\)/m);
  assert.match(readme, /^## Core Features\n\n<!-- gen:begin readme-core-features -->/m);
  assert.match(readme, /\]\(docs\/index\.md\)/);
  assert.match(readme, /\]\(docs\/setup-b2\.md\)/);

  assert.match(kit.read("docs/setup-b2.md"), /`FIXTURE_BUCKET`: Example bucket/);
  assert.match(kit.read("docs/dev-workflows.md"), /^\| `pnpm contract:export` \|/m);
  assert.match(kit.read("docs/deploy.md"), /vercel\.com\/new\/clone\?[^\n]+env=(?:[^&]*%2C)?FIXTURE_BUCKET&/);
  assert.match(kit.read("docs/index.md"), /\]\(\.\.\/ARCHITECTURE\.md\)/);
  assert.match(kit.read("docs/index.md"), /\]\(dev-workflows\.md#commands\)/);
  assert.match(kit.read("docs/index.md"), /\]\(deploy\.md\)/);
});

test("the README header renders the tagline, B2 attribution, and stack and feature summary", (t) => {
  const kit = fixture(t);
  succeeds(kit.run("gen-docs"));

  const header = kit.read("README.md").split("<!-- gen:end readme-header -->")[0];
  assert.match(header, /Build your next app\. A sample application backed by B2\./);
  assert.match(header, /Built for developers and AI coding agents/);
  assert.match(header, /\[Backblaze B2\]\([^\n]+utm_content=b2ai-oss-start\)/);
  assert.match(header, /\*\*What you get out of the box:\*\*\n- Full-stack dashboard UI/);
  assert.match(header, /^- File Upload: drag-and-drop upload with real-time progress$/m);
  assert.match(header, /^- Backend with a strict layered architecture and structural tests/m);
  assert.match(header, /^- Agent-optimized docs:/m);
});

test("the README screenshot callout links to Deploy and both pages use the same Vercel button", (t) => {
  const kit = fixture(t);
  succeeds(kit.run("gen-docs"));

  const readme = kit.read("README.md");
  assert.match(readme, /^> \*\*Deploy your own in one click\*\* → \[Deploy to Vercel\]\(#deploy\)/m);
  const button = readme.match(/^<!-- gen:begin readme-deploy-button -->\n(.+)\n<!-- gen:end readme-deploy-button -->$/m)?.[1];
  assert.ok(button, "the README should have a generated deploy button");
  assert.match(button, /^\[!\[Deploy to Vercel\]\(https:\/\/vercel\.com\/button\)\]\(https:\/\/vercel\.com\/new\/clone\?/);
  assert.match(button, /[?&]demo-description=A%20sample%20application%20backed%20by%20B2\.&/);
  assert.ok(kit.read("docs/deploy.md").includes(button));
});

test("check mode detects drift in each relocated region and a second generation is a no-op", (t) => {
  const kit = fixture(t);
  succeeds(kit.run("gen-docs"));

  for (const [path, region] of Object.entries(movedRegions)) {
    const original = kit.read(path);
    const marker = `<!-- gen:begin ${region} -->\n`;
    assert.ok(original.includes(marker), `${path} is missing its generated ${region} region`);
    const stale = original.replace(marker, `${marker}Stale generated content\n`);
    kit.write(path, stale);
    const check = kit.run("gen-docs", "--check");
    assert.equal(check.status, 1, `${path} drift should fail --check`);
    assert.ok(check.stderr.includes(`do not match the manifest: ${path}.`), check.stderr);
    assert.equal(kit.read(path), stale, "check mode must leave the file untouched");
    succeeds(kit.run("gen-docs"));
    assert.equal(kit.read(path), original);
  }

  const rerun = kit.run("gen-docs");
  succeeds(rerun);
  assert.match(rerun.stdout, /already current/);
  succeeds(kit.run("gen-docs", "--check"));
});

test("agent-doc checks use the command reference and enforce the button's whole-app deployment", (t) => {
  const kit = fixture(t);
  succeeds(kit.run("gen-docs"));
  kit.write("README.md", "# Sample\n\n[Documentation](docs/index.md)\n");
  const check = kit.run("check-agent-docs");

  assert.equal(check.status, 1);
  const commandFailures = check.stderr.split("\n").filter((line) => line.includes("README.md documents pnpm"));
  assert.deepEqual(commandFailures, [], "the quick start should not need the full command index");
  assert.match(check.stderr, /Vercel button covers the apps\/web Project/);
  assert.match(check.stderr, /Vercel button covers the services\/api Project/);
});
