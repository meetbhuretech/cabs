"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { updateEnquiryStatusAction } from "@/app/admin/(panel)/enquiries/actions";
import type { InquiryStatus } from "@prisma/client";

export function EnquiryStatusSelect({ id, status }: { id: string; status: InquiryStatus }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <select
      name="status"
      defaultValue={status}
      disabled={pending}
      className="h-9 rounded-lg border px-2 text-sm"
      onChange={(event) => {
        const formData = new FormData();
        formData.set("status", event.target.value);
        startTransition(async () => {
          await updateEnquiryStatusAction(id, formData);
          router.refresh();
        });
      }}
    >
      {(["NEW", "IN_PROGRESS", "CLOSED"] as const).map((s) => (
        <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
      ))}
    </select>
  );
}
