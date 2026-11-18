import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import { updateSkillCategorySchema } from "@/src/lib/skill-category/schemas";
import { getAccessContext, requireAdminMutation } from "@/src/lib/auth/guards";
import {
  deleteSkillCategory,
  getSkillCategoryById,
  updateSkillCategory,
} from "@/src/lib/skill-category/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { isAdmin } = await getAccessContext();
    const data = await getSkillCategoryById(id, { isAdmin });

    return jsonSuccess("Skill category fetched successfully", data);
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

    const input = updateSkillCategorySchema.parse(body);
    const data = await updateSkillCategory(id, input);

    return jsonSuccess("Skill category updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;
    await deleteSkillCategory(id);

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}