import type { Session } from "next-auth";
import { UserRole } from "@/generated/prisma/enums";
import { HttpError } from "@/src/lib/http-error";

export function isAdminSession(
  session: Session | null | undefined,
): session is Session & { user: { role: typeof UserRole.ADMIN; email?: string | null } } {
  return session?.user?.role === UserRole.ADMIN;
}

export function assertAdminSession(session: Session | null | undefined): Session {
  if (!session?.user) {
    throw new HttpError(401, "Unauthorized");
  }

  if (session.user.role !== "ADMIN") {
    throw new HttpError(403, "Forbidden");
  }

  return session;
}
