import { cache } from "react";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaClient } from "@prisma/client";

function isCloudflareWorkersRuntime() {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

function readCloudflareDatabaseUrl(): string {
  try {
    const value = getCloudflareContext().env as Record<string, unknown>;
    const hyperdrive = value.HYPERDRIVE as
      | { connectionString?: string }
      | undefined;
    if (
      hyperdrive &&
      typeof hyperdrive.connectionString === "string" &&
      hyperdrive.connectionString.trim()
    ) {
      return hyperdrive.connectionString.trim();
    }
    const databaseUrl = value.DATABASE_URL;
    return typeof databaseUrl === "string" ? databaseUrl.trim() : "";
  } catch {
    // `next build` and local Node do not always have a Worker request context.
    return "";
  }
}

function readDatabaseUrl(): string {
  const fromCloudflare = readCloudflareDatabaseUrl();
  if (fromCloudflare) {
    process.env.DATABASE_URL = fromCloudflare;
    return fromCloudflare;
  }

  return process.env.DATABASE_URL?.trim() ?? "";
}

function isTransientDbError(error: unknown): boolean {
  const text = [
    error instanceof Error ? error.message : String(error),
    error instanceof Error && error.cause ? String(error.cause) : "",
  ].join("\n");
  return /EAUTHTIMEOUT|08006|ECONNRESET|connection terminated|timeout while waiting|Can't reach database server|P1001|P1017|P2024/i.test(
    text,
  );
}

async function withTransientRetry<T>(run: () => Promise<T>, attempts = 3): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      last = error;
      if (!isTransientDbError(error) || attempt === attempts - 1) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
    }
  }
  throw last;
}

function createPrismaClient() {
  const databaseUrl = readDatabaseUrl();
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. On Cloudflare, add it under Settings > Build > Build variables and secrets for the Next.js build, and under Settings > Variables and Secrets for the live Worker.",
    );
  }

  const onWorkers = isCloudflareWorkersRuntime();
  const usesSupabase = /supabase\.(co|com)/i.test(databaseUrl);

  const adapter = new PrismaPg({
    connectionString: databaseUrl,
    // Workers cannot keep a TCP socket across requests. Node should reuse the
    // pool — otherwise every homepage query re-auths to the Sydney pooler and
    // Supavisor starts returning EAUTHTIMEOUT.
    max: onWorkers ? 1 : 5,
    maxUses: onWorkers ? 1 : 7_500,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: onWorkers ? 5_000 : 30_000,
    allowExitOnIdle: true,
    // workerd's net.Socket.setKeepAlive is unreliable and can fail the first query.
    keepAlive: onWorkers ? false : true,
    ssl: usesSupabase ? { rejectUnauthorized: false } : undefined,
  });

  const client = new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });

  return client.$extends({
    query: {
      async $allOperations({ args, query }) {
        return withTransientRetry(() => query(args));
      },
    },
  }) as unknown as PrismaClient;
}

/** One Prisma client per Worker request. Node reuses a process-wide pool. */
const getRequestPrismaClient = cache(createPrismaClient);
let nodePrisma: PrismaClient | undefined;

function getPrismaClient() {
  if (isCloudflareWorkersRuntime()) {
    return getRequestPrismaClient();
  }
  nodePrisma ??= createPrismaClient();
  return nodePrisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client as object, property, receiver);
    if (typeof value !== "function") return value;
    const bound = value.bind(client);
    if (property === "$transaction") {
      return (...args: unknown[]) =>
        withTransientRetry(() => bound(...args) as Promise<unknown>);
    }
    return bound;
  },
});
