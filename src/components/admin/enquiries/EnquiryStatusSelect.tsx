"use client";

import { useActionState } from "react";
import { updateEnquiryStatusAction } from "@/app/admin/(panel)/enquiries/actions";
import { AdminStatusSelect } from "@/components/admin/shared/AdminStatusSelect";
import type { InquiryStatus } from "@prisma/client";

const ENQUIRY_STATUSES = ["NEW", "IN_PROGRESS", "CLOSED"] as const;

export function EnquiryStatusSelect({ id, status }: { id: string; status: InquiryStatus }) {
  const [state, formAction, pending] = useActionState(
    updateEnquiryStatusAction.bind(null, id),
    {} as { error?: string },
  );

  return (
    <form action={formAction} className="flex min-w-0 flex-col items-stretch sm:items-end">
      <AdminStatusSelect
        name="status"
        value={status}
        options={ENQUIRY_STATUSES}
        disabled={pending}
        submitOnChange
        className="w-full sm:w-auto"
      />
      {state.error ? (
        <p className="mt-1 text-xs text-[#DC2626]">{state.error}</p>
      ) : null}
    </form>
  );
}
