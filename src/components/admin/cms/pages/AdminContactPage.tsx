"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminApiError, adminJson } from "@/components/admin/cms/admin-fetch";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";

type ContactRow = {
  id: string;
  email: string | null;
  phone: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  websiteUrl: string | null;
  contactText: string | null;
  isVisible: boolean;
};

export function AdminContactPage() {
  const [row, setRow] = useState<ContactRow | null>(null);
  const [labels, setLabels] = useState({
    contactHeading: "",
    contactLead: "",
    contactLeadExtra: "",
    formName: "",
    formEmail: "",
    formMessage: "",
    formSubmit: "",
    formSuccess: "",
    formError: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void Promise.all([
      adminJson<ContactRow[]>("/api/contact"),
      adminJson<{
        contactLabels: Record<string, string> | null;
      } | null>("/api/portfolio-settings"),
    ])
      .then(([contacts, settings]) => {
        setRow(contacts[0] ?? null);
        const saved = settings?.contactLabels ?? {};
        setLabels((prev) => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(saved).map(([key, value]) => [key, String(value)]),
          ),
        }));
      })
      .catch((err) =>
        setError(err instanceof AdminApiError ? err.message : "Load failed"),
      );
  }, []);

  async function saveContact(event: FormEvent) {
    event.preventDefault();
    if (!row) {
      return;
    }
    setError(null);
    try {
      await adminJson(`/api/contact/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          email: row.email,
          phone: row.phone,
          githubUrl: row.githubUrl,
          linkedinUrl: row.linkedinUrl,
          websiteUrl: row.websiteUrl,
          contactText: row.contactText,
          isVisible: row.isVisible,
        }),
      });
      setMessage("Contact profile saved.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  async function saveLabels(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await adminJson("/api/portfolio-settings", {
        method: "PATCH",
        body: JSON.stringify({ contactLabels: labels }),
      });
      setMessage("Contact labels saved.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  if (!row) {
    return <p className="admin-empty">No contact profile row — create one via API or seed.</p>;
  }

  return (
    <>
      <AdminPageHeader title="Contact" subtitle="Profile links and form copy." />
      {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
      {message ? <p className="admin-alert admin-alert--success">{message}</p> : null}
      <form className="admin-card" onSubmit={(e) => void saveContact(e)}>
        <h2 style={{ fontSize: "1rem" }}>Profile</h2>
        {(
          [
            ["email", "Email"],
            ["phone", "Phone"],
            ["githubUrl", "GitHub URL"],
            ["linkedinUrl", "LinkedIn URL"],
            ["websiteUrl", "Website URL"],
          ] as const
        ).map(([key, label]) => (
          <div className="admin-field" key={key}>
            <label>{label}</label>
            <input
              value={row[key] ?? ""}
              onChange={(e) => setRow({ ...row, [key]: e.target.value })}
            />
          </div>
        ))}
        <div className="admin-field">
          <label>Intro text</label>
          <textarea
            value={row.contactText ?? ""}
            onChange={(e) => setRow({ ...row, contactText: e.target.value })}
          />
        </div>
        <button className="admin-btn admin-btn--primary" type="submit">
          Save profile
        </button>
      </form>
      <form className="admin-card" style={{ marginTop: "1rem" }} onSubmit={(e) => void saveLabels(e)}>
        <h2 style={{ fontSize: "1rem" }}>Form labels</h2>
        {Object.entries(labels).map(([key, value]) => (
          <div className="admin-field" key={key}>
            <label>{key}</label>
            <input
              value={value}
              onChange={(e) => setLabels({ ...labels, [key]: e.target.value })}
            />
          </div>
        ))}
        <button className="admin-btn admin-btn--primary" type="submit">
          Save labels
        </button>
      </form>
    </>
  );
}