import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import {
  createContactSchema,
  listContactQuerySchema,
} from "@/lib/contact/schemas";
import { getAccessContext, requireAdminMutation } from "@/lib/auth/guards";
import { invalidatePortfolioHome } from "@/lib/portfolio/invalidate-home";
import { createContact, listContacts } from "@/lib/contact/server";

export async function GET(request: NextRequest) {
  try {
    const { isAdmin } = await getAccessContext();
    const query = listContactQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const data = await listContacts(query, { isAdmin });

    if (data.length === 0) {
      return jsonSuccess("There is no data in this table", data);
    }

    return jsonSuccess("Contacts fetched successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminMutation(request);

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = createContactSchema.parse(body);
    const data = await createContact(input);
    invalidatePortfolioHome();

    return jsonSuccess("Contact created successfully", data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
