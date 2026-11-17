import type { NextAuthRequest } from "next-auth";
import { auth } from "@/src/auth";
import { jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { assertAdminSession } from "@/src/lib/auth/session-policy";

export const GET = auth((request: NextAuthRequest) => {
  try {
    const session = assertAdminSession(request.auth);

    return jsonSuccess("Session active", {
      email: session.user.email,
      role: session.user.role,
    });
  } catch (error) {
    return handleRouteError(error);
  }
});