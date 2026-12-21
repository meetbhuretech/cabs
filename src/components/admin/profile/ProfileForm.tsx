"use client";

import { AlertCircle } from "lucide-react";
import { useActionState } from "react";
import {
  updateAdminProfileAction,
  type AdminProfileFormState,
} from "@/app/admin/(panel)/profile/actions";
import {
  AdminFormField,
  AdminSubmitButton,
  adminInputClass,
} from "@/components/admin/shared/form-ui";
import { fieldFromFormState } from "@/lib/admin-form-state";

export function ProfileForm({
  name,
  email,
  notice,
}: {
  name: string;
  email: string;
  notice?: string;
}) {
  const [state, formAction] = useActionState(
    updateAdminProfileAction,
    {} as AdminProfileFormState,
  );

  return (
    <form action={formAction} className="max-w-xl space-y-6 rounded-xl border bg-white p-4 sm:p-6">
      {notice && (
        <p className="rounded-lg bg-[#16A34A]/10 px-3 py-2 text-sm text-[#15803D]">
          {notice}
        </p>
      )}
      {state.error && (
        <p className="flex gap-2 text-sm text-[#B91C1C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {state.error}
        </p>
      )}
      <AdminFormField label="Name" name="name" error={state.fieldErrors?.name}>
        <input
          id="name"
          name="name"
          required
          defaultValue={fieldFromFormState(state, "name", name)}
          className={adminInputClass(state.fieldErrors?.name)}
        />
      </AdminFormField>
      <AdminFormField label="Email" name="email" hint="Email cannot be changed here.">
        <input
          id="email"
          value={email}
          readOnly
          className={`${adminInputClass()} bg-slate-50 text-[#64748B]`}
        />
      </AdminFormField>
      <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
        <AdminFormField
          label="Current password"
          name="currentPassword"
          error={state.fieldErrors?.currentPassword}
          hint="Needed only when changing password"
        >
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            className={adminInputClass(state.fieldErrors?.currentPassword)}
          />
        </AdminFormField>
        <AdminFormField
          label="New password"
          name="newPassword"
          error={state.fieldErrors?.newPassword}
          hint="Leave blank to keep the current password"
        >
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            className={adminInputClass(state.fieldErrors?.newPassword)}
          />
        </AdminFormField>
      </div>
      <AdminSubmitButton label="Save profile" />
    </form>
  );
}
