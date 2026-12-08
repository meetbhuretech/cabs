"use server";

import { redirect } from "next/navigation";
import { ADMIN_LOGIN_PATH, destroyAdminSession } from "@/lib/auth";

/** Revokes the server-side session, clears the cookie and returns to the login page. */
export async function logoutAction() {
  await destroyAdminSession();
  redirect(ADMIN_LOGIN_PATH);
}
