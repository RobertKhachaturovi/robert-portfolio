import { auth } from "@/src/auth";
import { jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      throw new HttpError(401, "Unauthorized");
    }

    return jsonSuccess("Session active", {
      email: session.user.email,
      role: session.user.role,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
