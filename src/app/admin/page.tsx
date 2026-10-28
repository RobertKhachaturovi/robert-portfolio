import { Suspense } from "react";
import { AdminAuthGate } from "@/src/app/admin/admin-auth-gate";
import { AdminPageFallback } from "@/src/app/admin/admin-page-fallback";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminPageFallback />}>
      <AdminAuthGate />
    </Suspense>
  );
}
