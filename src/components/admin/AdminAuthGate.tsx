import { connection } from "next/server";
import { auth } from "@/auth";
import { isAdminSession } from "@/lib/auth/session-policy";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";

export async function AdminAuthGate() {
  await connection();
  const session = await auth();

  if (!isAdminSession(session)) {
    return <AdminLogin />;
  }

  return <AdminDashboard email={session.user.email ?? ""} />;
}
