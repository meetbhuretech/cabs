import { Prisma } from "@prisma/client";

/**
 * Map Prisma errors to actionable admin-facing messages.
 * Keeps forms from showing a vague "Could not save" when the real issue is
 * schema drift, unique conflicts, or missing records.
 */
export function adminPrismaErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof Prisma.PrismaClientValidationError) {
    const unknownField = error.message.match(/Unknown argument `(\w+)`/);
    if (unknownField?.[1]) {
      return `Database client is out of date (unknown field "${unknownField[1]}"). Run \`npx prisma generate\` and restart the server.`;
    }
    return "Invalid data for this record. Check the form fields and try again.";
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002": {
        const target = Array.isArray(error.meta?.target)
          ? (error.meta?.target as string[]).join(", ")
          : String(error.meta?.target ?? "field");
        return `A record with this ${target} already exists.`;
      }
      case "P2025":
        return "This record no longer exists. Refresh the list and try again.";
      case "P2003":
        return "This record is linked to other data and cannot be changed that way.";
      case "P2014":
        return "This change conflicts with related records.";
      default:
        return `${fallback} (${error.code})`;
    }
  }

  return fallback;
}

export function logAdminPrismaError(scope: string, error: unknown) {
  console.error(`[${scope}]`, error);
}
