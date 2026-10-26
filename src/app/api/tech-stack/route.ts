import { NextRequest } from "next/server";
import { jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import {
  createTechStackSchema,
  listTechStackQuerySchema,
} from "@/src/lib/tech-stack/schemas";
import { getAccessContext, requireAdminMutation } from "@/src/lib/auth/guards";
import {
  createTechStack,
  listTechStacks,
} from "@/src/lib/tech-stack/server";

export async function GET(request: NextRequest) {
  try {
    const { isAdmin } = await getAccessContext();
    const query = listTechStackQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const data = await listTechStacks(query, { isAdmin });

    if (data.length === 0) {
      return jsonSuccess("There is no data in this table", data);
    }

    return jsonSuccess("Tech stack fetched successfully", data);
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

    const input = createTechStackSchema.parse(body);
    const data = await createTechStack(input);

    return jsonSuccess("Tech stack item created successfully", data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
