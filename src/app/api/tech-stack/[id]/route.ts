import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import { updateTechStackSchema } from "@/src/lib/tech-stack/schemas";
import {
  deleteTechStack,
  getTechStackById,
  updateTechStack,
} from "@/src/lib/tech-stack/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const data = await getTechStackById(id);

    return jsonSuccess("Tech stack item fetched successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = updateTechStackSchema.parse(body);
    const data = await updateTechStack(id, input);

    return jsonSuccess("Tech stack item updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    await deleteTechStack(id);

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}
