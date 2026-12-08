export type AdminFormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

export function formValuesFromFormData(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

export function checkboxFromFormState(
  state: AdminFormState,
  key: string,
  fallback: boolean,
): boolean {
  if (state.values) {
    const value = state.values[key];
    return value === "on" || value === "true" || value === "1";
  }
  return fallback;
}

export function fieldFromFormState(
  state: AdminFormState,
  key: string,
  fallback = "",
): string {
  return state.values?.[key] ?? fallback;
}

export function getImageFile(formData: FormData): File | null {
  const value = formData.get("image");
  if (!(value instanceof File) || value.size <= 0) return null;
  return value;
}

export function wantsImageRemoved(formData: FormData): boolean {
  const value = formData.get("removeImage");
  return value === "on" || value === "true" || value === "1";
}

export function parseLineList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value !== "string") return [];
  return value
    .split(/\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}
