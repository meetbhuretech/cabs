"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, CarFront, Loader2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { updateVehicleImageAction } from "@/app/admin/(panel)/vehicles/actions";
import { validateImageFile } from "@/lib/image-upload-shared";

/** Thumbnail that doubles as a one-click "change photo" button. */
export function VehicleImageUpload({
  vehicleId,
  vehicleName,
  imageUrl,
  canManage,
}: {
  vehicleId: string;
  vehicleName: string;
  imageUrl: string | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const thumb = imageUrl ? (
    <Image src={imageUrl} alt="" fill className="object-cover" sizes="56px" />
  ) : (
    <span className="flex h-full items-center justify-center text-[#94A3B8]">
      <CarFront className="h-4 w-4" aria-hidden />
    </span>
  );

  if (!canManage) {
    return (
      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md bg-slate-100">
        {thumb}
      </div>
    );
  }

  function onFileChange(file: File | undefined) {
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      setError(problem);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setError(null);
    const formData = new FormData();
    formData.set("image", file);
    startTransition(async () => {
      const result = await updateVehicleImageAction(vehicleId, formData);
      if (inputRef.current) inputRef.current.value = "";
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
        aria-label={`${imageUrl ? "Change" : "Upload"} photo for ${vehicleName}`}
        title={imageUrl ? "Change photo" : "Upload photo"}
        className="group relative block h-11 w-14 overflow-hidden rounded-md bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/50 focus-visible:outline-none"
      >
        {thumb}
        <span
          className={
            pending
              ? "absolute inset-0 flex items-center justify-center bg-black/50 text-white"
              : "absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          }
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Camera className="h-4 w-4" aria-hidden />
          )}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => onFileChange(event.target.files?.[0])}
      />
      {error && (
        <p role="alert" className="mt-1 max-w-[9rem] text-xs text-[#DC2626]">
          {error}
        </p>
      )}
    </div>
  );
}
