"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toggleServiceContentAction } from "@/app/admin/(panel)/services/actions";

export function ServiceActiveToggle({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await toggleServiceContentAction(id);
          router.refresh();
        })
      }
      className="text-sm font-semibold text-[#0B5ED7] hover:underline disabled:opacity-50"
    >
      {isActive ? "Deactivate" : "Activate"}
    </button>
  );
}
