import { cache } from "react";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaClient } from "@prisma/client";

function readCloudflareDatabaseUrl(): string {
  try {
    const value = getCloudflareContext().env as Record<string, unknown>;
    const databaseUrl = value.DATABASE_URL;
    return typeof databaseUrl === "string" ? databaseUrl.trim() : "";
  } catch {
    // `next build` and local Node do not always have a Worker request context.
    return "";
  }
}

function readDatabaseUrl(): string {
  const fromProcess = process.env.DATABASE_URL?.trim() ?? "";
  if (fromProcess) return fromProcess;

  const fromCloudflare = readCloudflareDatabaseUrl();
  if (fromCloudflare) {
    process.env.DATABASE_URL = fromCloudflare;
    return fromCloudflare;
  }

  return "";
}

function createPrismaClient() {
  const databaseUrl = readDatabaseUrl();
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set. On Cloudflare, add it under Settings > Build > Build variables and secrets for the Next.js build, and under Settings > Variables and Secrets for the live Worker.",
    );
  }

  // Workers cannot reuse a TCP connection across requests. `maxUses: 1`
  // opens a fresh connection for this request and then discards it.
  const adapter = new PrismaPg({
    connectionString: databaseUrl,
    maxUses: 1,
  });

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

/** One Prisma client per request. Safe on Cloudflare Workers and Node. */
const getPrismaClient = cache(createPrismaClient);

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client as object, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
