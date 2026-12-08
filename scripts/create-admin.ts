/**
 * Creates (or resets the password of) an admin user.
 *
 *   npm run admin:create -- --name "Jane Doe" --email jane@example.com --role ADMIN
 *   npm run admin:create -- --email jane@example.com --reset-password
 *
 * The password is prompted for (hidden). For non-interactive use, set the
 * ADMIN_PASSWORD environment variable for the command only; never commit it.
 */
import { createInterface } from "node:readline";
import { PrismaClient, type AdminRole } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { adminPasswordSchema } from "../src/lib/validation";

const prisma = new PrismaClient();
const ROLES: AdminRole[] = ["ADMIN", "MANAGER", "STAFF"];

function parseArgs(argv: string[]) {
  const args: Record<string, string | boolean> = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = argv[index + 1];
    if (next === undefined || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      index += 1;
    }
  }
  return args;
}

function promptHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const writable = rl as unknown as {
      _writeToOutput: (text: string) => void;
    };
    let muted = false;
    writable._writeToOutput = (text: string) => {
      if (!muted) process.stdout.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true;
  });
}

async function readPassword(): Promise<string> {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  if (!process.stdin.isTTY) {
    throw new Error("No TTY available. Set ADMIN_PASSWORD for this command.");
  }
  const password = await promptHidden("Password: ");
  const confirmation = await promptHidden("Confirm password: ");
  if (password !== confirmation) throw new Error("Passwords do not match.");
  return password;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const email = typeof args.email === "string" ? args.email.trim().toLowerCase() : "";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("--email is required and must be a valid email address.");
  }

  const existing = await prisma.adminUser.findUnique({ where: { email } });

  if (existing && !args["reset-password"]) {
    throw new Error(
      `${email} already exists. Pass --reset-password to set a new password.`,
    );
  }

  const parsedPassword = adminPasswordSchema.safeParse(await readPassword());
  if (!parsedPassword.success) {
    throw new Error(parsedPassword.error.issues[0]?.message ?? "Invalid password.");
  }
  const passwordHash = await hashPassword(parsedPassword.data);

  if (existing) {
    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: existing.id },
        data: { passwordHash },
      }),
      // Force re-login everywhere after a reset.
      prisma.adminSession.deleteMany({ where: { adminId: existing.id } }),
    ]);
    console.log(`Password updated for ${email}. Existing sessions were revoked.`);
    return;
  }

  const name = typeof args.name === "string" ? args.name.trim() : "";
  if (name.length < 2) throw new Error("--name is required (min 2 characters).");

  const role = (typeof args.role === "string" ? args.role.toUpperCase() : "ADMIN") as AdminRole;
  if (!ROLES.includes(role)) {
    throw new Error(`--role must be one of: ${ROLES.join(", ")}.`);
  }

  await prisma.adminUser.create({ data: { name, email, passwordHash, role } });
  console.log(`Created ${role} admin ${email}.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
