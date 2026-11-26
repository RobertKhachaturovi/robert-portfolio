import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { updateAboutBlockSchema } from "@/lib/about-block/schemas";
import {
  deleteAboutBlock,
  getAboutBlockById,
  updateAboutBlock,
} from "@/lib/about-block/server";
import { getAccessContext, requireAdminMutation } from "@/lib/auth/guards";
import { invalidatePortfolioHome } from "@/lib/portfolio/invalidate-home";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { isAdmin } = await getAccessContext();
    const data = await getAboutBlockById(id, { isAdmin });

    return jsonSuccess("About block fetched successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = updateAboutBlockSchema.parse(body);
    const data = await updateAboutBlock(id, input);
    invalidatePortfolioHome();

    return jsonSuccess("About block updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;
    await deleteAboutBlock(id);
    invalidatePortfolioHome();

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}