"use server";

import { redirect } from "next/navigation";
import {
  authenticateAdmin,
  createAdminSession,
  getClientIp,
  getSafeAdminRedirect,
} from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validation";

export type LoginFormState = {
  /** Form-level error (bad credentials, inactive account, throttling, outage). */
  error?: string;
  fieldErrors?: { email?: string; password?: string };
  /** Echoed back so the email field survives a failed attempt. */
  email?: string;
};

const GENERIC_ERROR = "Incorrect email or password.";

export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";

  const parsed = adminLoginSchema.safeParse({
    email,
    password: formData.get("password") ?? "",
    remember: formData.get("remember") ?? undefined,
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<LoginFormState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if ((field === "email" || field === "password") && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return { fieldErrors, email };
  }

  const { email: normalizedEmail, password, remember } = parsed.data;
  const rawNext = formData.get("next");
  const destination = getSafeAdminRedirect(
    typeof rawNext === "string" ? rawNext : null,
  );

  try {
    const result = await authenticateAdmin(
      normalizedEmail,
      password,
      await getClientIp(),
    );

    if (!result.ok) {
      switch (result.reason) {
        case "throttled":
          return {
            error: "Too many failed attempts. Please wait a few minutes and try again.",
            email,
          };
        case "inactive":
          return {
            error:
              "This account has been deactivated. Contact an administrator.",
            email,
          };
        default:
          return { error: GENERIC_ERROR, email };
      }
    }

    await createAdminSession(result.admin.id, remember);
  } catch (error) {
    console.error("[admin-login]", error);
    return {
      error: "Sign-in is temporarily unavailable. Please try again shortly.",
      email,
    };
  }

  // redirect() throws, so it must stay outside the try/catch above.
  redirect(destination);
}
