import type { Session } from "next-auth";
import { HttpError } from "@/src/lib/http-error";

export function assertAdminSession(session: Session | null | undefined): Session {
  if (!session?.user) {
    throw new HttpError(401, "Unauthorized");
  }

  if (session.user.role !== "ADMIN") {
    throw new HttpError(403, "Forbidden");
  }

  return session;
}
