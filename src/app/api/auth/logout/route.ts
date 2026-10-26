import { signOut } from "@/src/auth";
import { jsonMessage } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { assertMutationOrigin } from "@/src/lib/auth/origin";

export async function POST(request: Request) {
  try {
    assertMutationOrigin(request);
    await signOut({ redirect: false });

    return jsonMessage("Logged out successfully");
  } catch (error) {
    return handleRouteError(error);
  }
}
