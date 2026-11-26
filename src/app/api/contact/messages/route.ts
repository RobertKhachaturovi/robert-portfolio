import { NextRequest } from "next/server";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { listContactMessagesQuerySchema } from "@/lib/contact-message/schemas";
import { listContactMessages } from "@/lib/contact-message/server";
import { requireAdmin } from "@/lib/auth/guards";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const query = listContactMessagesQuerySchema.parse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    const data = await listContactMessages(query);

    return jsonSuccess(
      data.length === 0
        ? "There is no data in this table"
        : "Contact messages fetched successfully",
      data,
    );
  } catch (error) {
    return handleRouteError(error);
  }
}