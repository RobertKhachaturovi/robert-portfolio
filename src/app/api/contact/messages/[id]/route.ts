import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { updateContactMessageSchema } from "@/lib/contact-message/schemas";
import {
  deleteContactMessage,
  getContactMessageById,
  updateContactMessage,
} from "@/lib/contact-message/server";
import { requireAdmin, requireAdminMutation } from "@/lib/auth/guards";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const data = await getContactMessageById(id);

    return jsonSuccess("Contact message fetched successfully", data);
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

    const input = updateContactMessageSchema.parse(body);
    const data = await updateContactMessage(id, input);

    return jsonSuccess("Contact message updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;
    await deleteContactMessage(id);

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}