"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toggleFleetCategoryActiveAction } from "@/app/admin/(panel)/vehicle-categories/actions";

export function CategoryActiveToggle({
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
          await toggleFleetCategoryActiveAction(id);
          router.refresh();
        })
      }
      className="text-sm font-semibold text-[#0B5ED7] hover:underline disabled:opacity-50"
    >
      {isActive ? "Deactivate" : "Activate"}
    </button>
  );
}
