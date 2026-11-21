import { Suspense } from "react";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminPageFallback />}>
      <AdminAuthGate />
    </Suspense>
  );
}
