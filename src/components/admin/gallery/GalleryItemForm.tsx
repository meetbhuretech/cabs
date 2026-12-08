"use client";

import Image from "next/image";
import { useActionState } from "react";
import { createGalleryItemAction, updateGalleryItemAction, type GalleryFormState } from "@/app/admin/(panel)/gallery/actions";
import { AdminButton } from "@/components/admin/AdminButton";
import { AdminFormField, AdminSubmitButton, adminInputClass } from "@/components/admin/shared/form-ui";
import { checkboxFromFormState, fieldFromFormState } from "@/lib/admin-form-state";
import type { AdminGalleryListItem } from "@/lib/cms-shared";

export function GalleryItemForm({ mode, item, notice }: { mode: "create" | "edit"; item?: AdminGalleryListItem; notice?: string }) {
  const action = mode === "create" ? createGalleryItemAction : updateGalleryItemAction.bind(null, item!.id);
  const [state, formAction] = useActionState(action, {} as GalleryFormState);

  return (
    <form action={formAction} encType="multipart/form-data" className="max-w-3xl space-y-4 rounded-xl border bg-white p-4 sm:p-6">
      {notice && <p className="text-sm text-[#15803D]">{notice}</p>}
      {state.error && <p className="text-sm text-[#DC2626]">{state.error}</p>}
      <AdminFormField label="Label" name="label" error={state.fieldErrors?.label}>
        <input id="label" name="label" required defaultValue={fieldFromFormState(state, "label", item?.label ?? "")} className={adminInputClass(state.fieldErrors?.label)} />
      </AdminFormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <AdminFormField label="Aspect" name="aspect" error={state.fieldErrors?.aspect}>
          <select id="aspect" name="aspect" defaultValue={fieldFromFormState(state, "aspect", item?.aspect ?? "SQUARE")} className={adminInputClass(state.fieldErrors?.aspect)}>
            <option value="SQUARE">Square</option>
            <option value="WIDE">Wide</option>
            <option value="TALL">Tall</option>
          </select>
        </AdminFormField>
        <AdminFormField label="Sort order" name="sortOrder" error={state.fieldErrors?.sortOrder}>
          <input id="sortOrder" name="sortOrder" type="number" defaultValue={fieldFromFormState(state, "sortOrder", String(item?.sortOrder ?? 0))} className={adminInputClass(state.fieldErrors?.sortOrder)} />
        </AdminFormField>
      </div>
      <AdminFormField label="Image" name="image" error={state.fieldErrors?.image} hint="JPG, PNG, WEBP or GIF up to 5 MB.">
        {item?.imageUrl && (
          <div className="relative mb-3 h-40 w-full max-w-sm overflow-hidden rounded-lg bg-slate-100">
            <Image src={item.imageUrl} alt="" fill className="object-cover" sizes="320px" />
          </div>
        )}
        <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="block w-full text-sm" />
      </AdminFormField>
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={checkboxFromFormState(state, "isActive", item?.isActive ?? true)} className="h-4 w-4" /> Active</label>
      <div className="flex gap-3 border-t pt-4"><AdminSubmitButton label={mode === "create" ? "Create" : "Save"} /><AdminButton href="/admin/gallery" variant="outline">Back to gallery</AdminButton></div>
    </form>
  );
}
