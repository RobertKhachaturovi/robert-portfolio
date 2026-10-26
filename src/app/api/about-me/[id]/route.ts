import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import { updateAboutMeSchema } from "@/src/lib/about-me/schemas";
import { requireAdminMutation } from "@/src/lib/auth/guards";
import {
  deleteAboutMe,
  getAboutMeById,
  updateAboutMe,
} from "@/src/lib/about-me/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const data = await getAboutMeById(id);

    return jsonSuccess("About me entry fetched successfully", data);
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

    const input = updateAboutMeSchema.parse(body);
    const data = await updateAboutMe(id, input);

    return jsonSuccess("About me entry updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;
    await deleteAboutMe(id);

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}
