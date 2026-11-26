import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import {
  createSkillCategorySchema,
  listSkillCategoryQuerySchema,
} from "@/lib/skill-category/schemas";
import { getAccessContext, requireAdminMutation } from "@/lib/auth/guards";
import { invalidatePortfolioHome } from "@/lib/portfolio/invalidate-home";
import {
  createSkillCategory,
  listSkillCategories,
} from "@/lib/skill-category/server";

export async function GET(request: NextRequest) {
  try {
    const { isAdmin } = await getAccessContext();
    const query = listSkillCategoryQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const data = await listSkillCategories(query, { isAdmin });

    if (data.length === 0) {
      return jsonSuccess("There is no data in this table", data);
    }

    return jsonSuccess("Skill categories fetched successfully", data);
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

    const input = createSkillCategorySchema.parse(body);
    const data = await createSkillCategory(input);
    invalidatePortfolioHome();

    return jsonSuccess("Skill category created successfully", data, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}