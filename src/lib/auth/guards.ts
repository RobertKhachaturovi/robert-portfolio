import { auth } from "@/auth";
import { assertMutationOrigin } from "@/lib/auth/origin";
import { assertAdminSession } from "@/lib/auth/session-policy";

export { assertAdminSession } from "@/lib/auth/session-policy";

export async function getAccessContext() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return { session, isAdmin };
}

export async function requireAdmin() {
  const session = await auth();
  return assertAdminSession(session);
}

export async function requireAdminMutation(request: Request) {
  assertMutationOrigin(request);
  return requireAdmin();
}
