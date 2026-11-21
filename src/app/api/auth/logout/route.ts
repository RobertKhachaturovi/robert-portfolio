import { signOut } from "@/auth";
import { jsonMessage } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { assertMutationOrigin } from "@/lib/auth/origin";

export async function POST(request: Request) {
  try {
    assertMutationOrigin(request);
    await signOut({ redirect: false });

    return jsonMessage("Logged out successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}
