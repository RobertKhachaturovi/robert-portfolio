import { NextRequest } from "next/server";
import { jsonMessage, jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import { updateContactSchema } from "@/src/lib/contact/schemas";
import { getAccessContext, requireAdminMutation } from "@/src/lib/auth/guards";
import {
  deleteContact,
  getContactById,
  updateContact,
} from "@/src/lib/contact/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { isAdmin } = await getAccessContext();
    const data = await getContactById(id, { isAdmin });

    return jsonSuccess("Contact fetched successfully", data);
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

    const input = updateContactSchema.parse(body);
    const data = await updateContact(id, input);

    return jsonSuccess("Contact updated successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireAdminMutation(request);
    const { id } = await context.params;
    await deleteContact(id);

    return jsonMessage("Deleted successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}
