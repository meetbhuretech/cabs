import { spawnSync } from "node:child_process";

/**
 * Wrangler requires this when Hyperdrive is in wrangler.jsonc, even if the
 * process is a CI `next build` rather than `wrangler dev`. Reuse DATABASE_URL
 * so Cloudflare Workers Builds do not need a second secret.
 */
function ensureHyperdriveLocalConnectionString() {
  const key = "CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE";
  if (process.env[key]?.trim()) return;
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    process.env[key] = databaseUrl;
  }
}

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function isCloudflareWorkersBuild() {
  return (
    process.env.WORKERS_CI === "1" ||
    Boolean(process.env.WORKERS_CI_BUILD_UUID)
  );
}

function isNestedOpenNextBuild() {
  // OpenNext sets this before it calls `npm run build`.
  return process.env.NEXT_PRIVATE_STANDALONE === "true";
}

// Cloudflare's default pipeline is `npm run build` then `wrangler deploy`.
// Wrangler then calls `opennextjs-cloudflare deploy`, which needs `.open-next`.
// Run the full OpenNext build in CI so the default dashboard commands work.
// OpenNext will call `npm run build` again; the nested call only runs Next.js.
ensureHyperdriveLocalConnectionString();

if (isCloudflareWorkersBuild() && !isNestedOpenNextBuild()) {
  console.log(
    "Cloudflare Workers build detected: running opennextjs-cloudflare build",
  );
  run("npx", ["opennextjs-cloudflare", "build"]);
  process.exit(0);
}

run("npx", ["prisma", "generate"]);
run("npx", ["next", "build"]);
