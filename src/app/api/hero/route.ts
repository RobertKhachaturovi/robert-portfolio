import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { getAccessContext, requireAdminMutation } from "@/lib/auth/guards";
import { updateHeroContentSchema } from "@/lib/hero-content/schemas";
import {
  getHeroContentForAdmin,
  getPublicHeroContent,
  upsertHeroContent,
} from "@/lib/hero-content/server";
import { invalidatePortfolioHome } from "@/lib/portfolio/invalidate-home";

export async function GET() {
  try {
    const { isAdmin } = await getAccessContext();
    const data = isAdmin
      ? await getHeroContentForAdmin()
      : await getPublicHeroContent();

    return jsonSuccess(
      data ? "Hero content fetched successfully" : "Hero content is not configured",
      data,
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminMutation(request);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = updateHeroContentSchema.parse(body);
    const data = await upsertHeroContent(input);
    invalidatePortfolioHome();

    return jsonSuccess("Hero content saved successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}