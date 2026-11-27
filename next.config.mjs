import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

// Short commit hash baked in at build time so the menu shows which build is live.
// Cloudflare's git builds expose CF_PAGES_COMMIT_SHA; local builds ask git.
function commitSha() {
  if (process.env.CF_PAGES_COMMIT_SHA) return process.env.CF_PAGES_COMMIT_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "";
  }
}

const sha = commitSha();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Cloudflare Pages deployment
  // Comment out for local `next dev`
  // experimental: { runtime: "edge" },
  env: {
    NEXT_PUBLIC_APP_VERSION: sha ? `v${version} · ${sha}` : `v${version}`,
  },
};

export default nextConfig;
