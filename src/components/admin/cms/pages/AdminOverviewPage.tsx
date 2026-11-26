"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminApiError, adminJson } from "@/components/admin/cms/admin-fetch";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";

type Overview = {
  totals: {
    projects: number;
    skills: number;
    categories: number;
    aboutBlocks: number;
    contacts: number;
    messages: number;
  };
  hidden: { projects: number; skills: number; categories: number };
  unreadMessages: number;
  recentMessages: Array<{
    id: string;
    name: string;
    email: string;
    createdAt: string;
    isRead: boolean;
  }>;
};

export function AdminOverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void adminJson<Overview>("/api/admin/overview")
      .then(setData)
      .catch((err) =>
        setError(err instanceof AdminApiError ? err.message : "Load failed"),
      );
  }, []);

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        subtitle="Live counts from your database."
        actions={
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link className="admin-btn admin-btn--primary" href="/admin/projects">
              New project
            </Link>
            <Link className="admin-btn admin-btn--primary" href="/admin/skills">
              New skill
            </Link>
          </div>
        }
      />
      {error ? (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      ) : null}
      {!data ? (
        <p className="admin-empty">Loading overview…</p>
      ) : (
        <div className="admin-grid admin-grid--stats">
          {[
            ["Projects", data.totals.projects],
            ["Skills", data.totals.skills],
            ["Categories", data.totals.categories],
            ["About blocks", data.totals.aboutBlocks],
            ["Messages", data.totals.messages],
            ["Unread", data.unreadMessages],
          ].map(([label, value]) => (
            <div key={label} className="admin-card admin-stat">
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
          <div className="admin-card admin-stat">
            <strong>
              {data.hidden.projects + data.hidden.skills + data.hidden.categories}
            </strong>
            <span>Hidden items</span>
          </div>
        </div>
      )}
      {data?.recentMessages.length ? (
        <section className="admin-card" style={{ marginTop: "1rem" }}>
          <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>
            Recent messages
          </h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentMessages.map((message) => (
                <tr key={message.id}>
                  <td>{message.name}</td>
                  <td>{message.email}</td>
                  <td>{message.isRead ? "Read" : "Unread"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
    </>
  );
}