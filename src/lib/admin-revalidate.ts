import { revalidatePath } from "next/cache";

export function revalidateSiteContent() {
  revalidatePath("/");
  // /cabs also has From / To pickers fed by locations + routes.
  revalidatePath("/cabs");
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
  revalidatePath("/");
  revalidatePath("/cabs");
  revalidatePath("/services");
}
