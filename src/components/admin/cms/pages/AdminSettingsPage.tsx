"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminApiError, adminJson } from "@/components/admin/cms/admin-fetch";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";
import { MediaUrlField } from "@/components/admin/cms/MediaUrlField";

type Settings = {
  siteName: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  ogImageUrl: string | null;
  faviconUrl: string | null;
  footerText: string | null;
  copyrightText: string | null;
  sectionLabels: Record<string, string> | null;
};

function settingsToForm(data: Settings) {
  const labels = data.sectionLabels ?? {};
  return {
    siteName: data.siteName ?? "",
    metaTitle: data.metaTitle ?? "",
    metaDescription: data.metaDescription ?? "",
    ogImageUrl: data.ogImageUrl ?? "",
    faviconUrl: data.faviconUrl ?? "",
    footerText: data.footerText ?? "",
    copyrightText: data.copyrightText ?? "",
    skillsHeading: labels.skillsHeading ?? "",
    projectsHeading: labels.projectsHeading ?? "",
    aboutHeading: labels.aboutHeading ?? "",
  };
}

export function AdminSettingsPage() {
  const [form, setForm] = useState({
    siteName: "",
    metaTitle: "",
    metaDescription: "",
    ogImageUrl: "",
    faviconUrl: "",
    footerText: "",
    copyrightText: "",
    skillsHeading: "",
    projectsHeading: "",
    aboutHeading: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void adminJson<Settings | null>("/api/portfolio-settings")
      .then((data) => {
        if (!active || !data) {
          return;
        }
        setForm(settingsToForm(data));
      })
      .catch((err) => {
        if (!active) {
          return;
        }
        setError(err instanceof AdminApiError ? err.message : "Load failed");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const saved = await adminJson<Settings | null>("/api/portfolio-settings", {
        method: "PATCH",
        body: JSON.stringify({
          siteName: form.siteName || null,
          metaTitle: form.metaTitle || null,
          metaDescription: form.metaDescription || null,
          ogImageUrl: form.ogImageUrl || null,
          faviconUrl: form.faviconUrl || null,
          footerText: form.footerText || null,
          copyrightText: form.copyrightText || null,
          sectionLabels: {
            ...(form.skillsHeading.trim()
              ? { skillsHeading: form.skillsHeading.trim() }
              : {}),
            ...(form.projectsHeading.trim()
              ? { projectsHeading: form.projectsHeading.trim() }
              : {}),
            ...(form.aboutHeading.trim()
              ? { aboutHeading: form.aboutHeading.trim() }
              : {}),
          },
        }),
      });
      if (saved) {
        setForm(settingsToForm(saved));
      }
      setMessage("Settings saved. Refresh the public site to see label changes.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  if (loading) {
    return <p className="admin-empty">Loading settings…</p>;
  }

  return (
    <>
      <AdminPageHeader title="Settings" subtitle="Global SEO and section labels." />
      {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
      {message ? <p className="admin-alert admin-alert--success">{message}</p> : null}
      <form className="admin-card" onSubmit={(e) => void onSubmit(e)}>
        {(
          [
            ["siteName", "Site name"],
            ["metaTitle", "Meta title"],
            ["metaDescription", "Meta description"],
            ["footerText", "Footer text"],
            ["copyrightText", "Copyright"],
            ["skillsHeading", "Skills heading"],
            ["projectsHeading", "Projects heading"],
            ["aboutHeading", "About heading"],
          ] as const
        ).map(([key, label]) => {
          const fieldId = `settings-${key}`;
          return (
            <div className="admin-field" key={key}>
              <label htmlFor={fieldId}>{label}</label>
              {key === "metaDescription" || key === "footerText" ? (
                <textarea
                  id={fieldId}
                  data-testid={fieldId}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              ) : (
                <input
                  id={fieldId}
                  data-testid={fieldId}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              )}
            </div>
          );
        })}
        <MediaUrlField
          label="Open Graph image"
          value={form.ogImageUrl}
          onChange={(value) => setForm({ ...form, ogImageUrl: value })}
        />
        <MediaUrlField
          label="Favicon"
          value={form.faviconUrl}
          onChange={(value) => setForm({ ...form, faviconUrl: value })}
        />
        <button
          className="admin-btn admin-btn--primary"
          type="submit"
          data-testid="settings-save"
        >
          Save settings
        </button>
      </form>
    </>
  );
}