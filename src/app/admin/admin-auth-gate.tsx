import { connection } from "next/server";
import { auth } from "@/src/auth";
import { isAdminSession } from "@/src/lib/auth/session-policy";
import { AdminDashboard } from "@/src/app/admin/admin-dashboard";
import { AdminLogin } from "@/src/app/admin/admin-login";

export async function AdminAuthGate() {
  await connection();
  const session = await auth();

  if (!isAdminSession(session)) {
    return <AdminLogin />;
  }

  return <AdminDashboard email={session.user.email ?? ""} />;
}
