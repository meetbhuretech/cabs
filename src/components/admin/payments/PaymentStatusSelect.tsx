"use client";

import { useActionState } from "react";
import type { PaymentStatus } from "@prisma/client";
import { updatePaymentStatusAction } from "@/app/admin/(panel)/payments/actions";
import { AdminStatusSelect } from "@/components/admin/shared/AdminStatusSelect";

const PAYMENT_STATUSES = ["CREATED", "PENDING", "PAID", "FAILED", "REFUNDED"] as const;

export function PaymentStatusSelect({
  id,
  status,
}: {
  id: string;
  status: PaymentStatus;
}) {
  const [state, formAction, pending] = useActionState(
    updatePaymentStatusAction.bind(null, id),
    {} as { error?: string },
  );

  return (
    <form action={formAction} className="flex min-w-0 flex-col items-stretch sm:items-end">
      <AdminStatusSelect
        name="status"
        value={status}
        options={PAYMENT_STATUSES}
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
