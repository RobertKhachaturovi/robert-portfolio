import { NextRequest } from "next/server";
import { jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import {
  createAboutMeSchema,
  listAboutMeQuerySchema,
} from "@/src/lib/about-me/schemas";
import { requireAdminMutation } from "@/src/lib/auth/guards";
import {
  createAboutMe,
  listAboutMeEntries,
} from "@/src/lib/about-me/server";

export async function GET(request: NextRequest) {
  try {
    const query = listAboutMeQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const data = await listAboutMeEntries(query);

    if (data.length === 0) {
      return jsonSuccess("There is no data in this table", data);
    }

    return jsonSuccess("About me entries fetched successfully", data);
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

    const input = createAboutMeSchema.parse(body);
    const data = await createAboutMe(input);

    return jsonSuccess("About me entry created successfully", data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
