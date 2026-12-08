import { revalidatePath, updateTag } from "next/cache";
import { CONTENT_CACHE_TAG } from "@/lib/content";
import { VEHICLES_CACHE_TAG } from "@/lib/fleet";

export function revalidateSiteContent() {
  updateTag(CONTENT_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/services/local");
  revalidatePath("/services/outstation");
  revalidatePath("/services/airport");
  revalidatePath("/services/corporate");
  revalidatePath("/services/wedding");
  revalidatePath("/routes");
  revalidatePath("/contact");
  revalidatePath("/about");
}

export function revalidateFleetPublic() {
  updateTag(VEHICLES_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/cabs");
  revalidatePath("/services");
}
