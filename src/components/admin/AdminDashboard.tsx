"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminDashboardProps = {
  email: string;
};

export function AdminDashboard({ email }: AdminDashboardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        setError("Could not sign out. Please try again.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Could not sign out. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center gap-8 bg-zinc-50 px-4 py-12 dark:bg-black">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Hello Admin
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{email}</p>
      </div>

      {error ? (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="flex h-11 min-w-[140px] items-center justify-center rounded-full border border-black/[.08] px-6 text-sm font-medium transition-colors hover:bg-black/[.04] disabled:opacity-60 dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
      >
        {loading ? "Signing out…" : "Log out"}
      </button>
    </div>
  );
}
