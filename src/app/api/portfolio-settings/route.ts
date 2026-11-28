import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { requireAdmin, requireAdminMutation } from "@/lib/auth/guards";
import { updatePortfolioSettingsSchema } from "@/lib/portfolio-settings/schemas";
import {
  getPortfolioSettings,
  upsertPortfolioSettings,
} from "@/lib/portfolio-settings/server";
import { invalidatePortfolioHome } from "@/lib/portfolio/invalidate-home";

export async function GET() {
  try {
    await requireAdmin();
    const data = await getPortfolioSettings();
    return jsonSuccess("Portfolio settings fetched successfully", data, 200, {
      "Cache-Control": "private, no-store",
    });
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

    const input = updatePortfolioSettingsSchema.parse(body);
    const data = await upsertPortfolioSettings(input);
    invalidatePortfolioHome();

    return jsonSuccess("Portfolio settings saved successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}