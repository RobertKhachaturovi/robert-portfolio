"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import "./admin.css";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/hero", label: "Hero" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/contact", label: "Contact" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/settings", label: "Settings" },
] as const;

type Props = {
  email: string;
  children: ReactNode;
};

export function AdminShell({ email, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const navReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function onLogout() {
    setLoggingOut(true);
    setLogoutError(null);
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setLogoutError("Could not sign out.");
        setLoggingOut(false);
        return;
      }
      router.refresh();
    } catch {
      setLogoutError("Could not sign out.");
      setLoggingOut(false);
    }
  }

  return (
    <div className="admin-cms">
      <aside className="admin-cms__sidebar">
        <div className="admin-cms__brand">Portfolio CMS</div>
        <p className="admin-cms__subtitle">{email}</p>
        <nav className="admin-cms__nav" aria-label="Admin">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={
                navReady && pathname === item.href ? "page" : undefined
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="admin-cms__footer">
          <Link className="admin-btn" href="/" target="_blank" rel="noreferrer">
            View site
          </Link>
          {logoutError ? (
            <p className="admin-alert admin-alert--error" role="alert">
              {logoutError}
            </p>
          ) : null}
          <button
            type="button"
            className="admin-btn"
            onClick={onLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Signing out…" : "Log out"}
          </button>
        </div>
      </aside>
      <main className="admin-cms__main">{children}</main>
    </div>
  );
}