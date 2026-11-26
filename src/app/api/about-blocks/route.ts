import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import {
  createAboutBlockSchema,
  reorderAboutBlocksSchema,
} from "@/lib/about-block/schemas";
import {
  createAboutBlock,
  listAboutBlocks,
  reorderAboutBlocks,
} from "@/lib/about-block/server";
import { getAccessContext, requireAdminMutation } from "@/lib/auth/guards";
import { invalidatePortfolioHome } from "@/lib/portfolio/invalidate-home";

export async function GET() {
  try {
    const { isAdmin } = await getAccessContext();
    const data = await listAboutBlocks({ isAdmin });

    return jsonSuccess(
      data.length === 0
        ? "There is no data in this table"
        : "About blocks fetched successfully",
      data,
    );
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

    const input = createAboutBlockSchema.parse(body);
    const data = await createAboutBlock(input);
    invalidatePortfolioHome();

    return jsonSuccess("About block created successfully", data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminMutation(request);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = reorderAboutBlocksSchema.parse(body);
    const data = await reorderAboutBlocks(input.orderedIds);
    invalidatePortfolioHome();

    return jsonSuccess("About blocks reordered successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}