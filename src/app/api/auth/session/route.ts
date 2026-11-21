import type { NextAuthRequest } from "next-auth";
import { auth } from "@/auth";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { assertAdminSession } from "@/lib/auth/session-policy";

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