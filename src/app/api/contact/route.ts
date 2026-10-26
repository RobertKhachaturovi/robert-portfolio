import { NextRequest } from "next/server";
import { jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import {
  createContactSchema,
  listContactQuerySchema,
} from "@/src/lib/contact/schemas";
import { createContact, listContacts } from "@/src/lib/contact/server";

export async function GET(request: NextRequest) {
  try {
    const query = listContactQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const data = await listContacts(query);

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
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = createContactSchema.parse(body);
    const data = await createContact(input);

    return jsonSuccess("Contact created successfully", data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
