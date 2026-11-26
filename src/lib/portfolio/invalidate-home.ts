import { revalidatePath } from "next/cache";

/** Drop cached home RSC payload after CMS edits (Cache Components). */
export function invalidatePortfolioHome() {
  revalidatePath("/");
}