import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import { updateProjectSchema } from "@/src/lib/project/schemas";
import { getAccessContext, requireAdminMutation } from "@/src/lib/auth/guards";
import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/src/lib/project/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { isAdmin } = await getAccessContext();
    const data = await getProjectById(id, { isAdmin });

    return jsonSuccess("Project fetched successfully", data);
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

    const input = updateProjectSchema.parse(body);
    const data = await updateProject(id, input);

    return jsonSuccess("Project updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;
    await deleteProject(id);

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}
