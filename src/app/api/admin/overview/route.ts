import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { getAdminOverviewStats } from "@/lib/admin/overview/server";
import { requireAdmin } from "@/lib/auth/guards";

export async function GET() {
  try {
    await requireAdmin();
    const data = await getAdminOverviewStats();
    return jsonSuccess("Admin overview fetched successfully", data);
  } catch (error) {
    return handleRouteError(error);
  }
}