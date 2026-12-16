import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaSchemaHash: string | undefined;
};

/** Bump when schema fields change so a stale Next.js process does not keep an old client. */
const PRISMA_SCHEMA_HASH = "location-description-v1";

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

  return new PrismaClient({
    datasources: {
      db: { url: databaseUrl },
    },
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

function getPrismaClient() {
  if (
    process.env.NODE_ENV !== "production" &&
    globalForPrisma.prisma &&
    globalForPrisma.prismaSchemaHash !== PRISMA_SCHEMA_HASH
  ) {
    void globalForPrisma.prisma.$disconnect().catch(() => undefined);
    globalForPrisma.prisma = undefined;
  }

  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const client = createPrismaClient();
  globalForPrisma.prisma = client;
  globalForPrisma.prismaSchemaHash = PRISMA_SCHEMA_HASH;
  return client;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client as object, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
