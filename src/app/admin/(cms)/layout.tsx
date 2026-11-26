import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import { isAdminSession } from "@/lib/auth/session-policy";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminShell } from "@/components/admin/cms/AdminShell";

export const instant = false;

function AdminFallback() {
  return <p className="admin-empty">Loading admin…</p>;
}

async function AdminCmsGate({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await auth();

  if (!isAdminSession(session)) {
    return <AdminLogin />;
  }

  return (
    <AdminShell email={session.user.email ?? ""}>{children}</AdminShell>
  );
}

export default function AdminCmsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminCmsGate>{children}</AdminCmsGate>
    </Suspense>
  );
}