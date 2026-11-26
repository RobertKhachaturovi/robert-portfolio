"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminApiError, adminJson } from "@/components/admin/cms/admin-fetch";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";
import { MediaUrlField } from "@/components/admin/cms/MediaUrlField";

type HeroRow = {
  heading: string;
  professionalTitle: string | null;
  leadParagraph: string | null;
  subtitle: string | null;
  description: string | null;
  scrollHint: string | null;
  profileImageUrl: string | null;
  illustrationUrl: string | null;
  highlightedWords: string[] | null;
  showScrollHint: boolean;
  isVisible: boolean;
  buttons?: Array<{ label?: string; href?: string; isVisible?: boolean }> | null;
};

const empty: HeroRow = {
  heading: "",
  professionalTitle: "",
  leadParagraph: "",
  subtitle: "",
  description: "",
  scrollHint: "",
  profileImageUrl: "",
  illustrationUrl: "",
  highlightedWords: [],
  showScrollHint: true,
  isVisible: true,
};

export function AdminHeroPage() {
  const [form, setForm] = useState<HeroRow>(empty);
  const [highlights, setHighlights] = useState("");
  const [primaryButtonLabel, setPrimaryButtonLabel] = useState("");
  const [primaryButtonHref, setPrimaryButtonHref] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void adminJson<HeroRow | null>("/api/hero")
      .then((data) => {
        if (data) {
          setForm({
            ...empty,
            ...data,
            professionalTitle: data.professionalTitle ?? "",
            leadParagraph: data.leadParagraph ?? "",
            subtitle: data.subtitle ?? "",
            description: data.description ?? "",
            scrollHint: data.scrollHint ?? "",
            profileImageUrl: data.profileImageUrl ?? "",
            illustrationUrl: data.illustrationUrl ?? "",
          });
          setHighlights((data.highlightedWords ?? []).join(", "));
          const buttons = Array.isArray(data.buttons) ? data.buttons : [];
          const primary = buttons[0];
          setPrimaryButtonLabel(primary?.label ?? "");
          setPrimaryButtonHref(primary?.href ?? "");
        }
      })
      .catch((err) =>
        setError(err instanceof AdminApiError ? err.message : "Load failed"),
      )
      .finally(() => setLoading(false));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await adminJson("/api/hero", {
        method: "PATCH",
        body: JSON.stringify({
          heading: form.heading,
          professionalTitle: form.professionalTitle || null,
          leadParagraph: form.leadParagraph || null,
          subtitle: form.subtitle || null,
          description: form.description || null,
          scrollHint: form.scrollHint || null,
          profileImageUrl: form.profileImageUrl || null,
          illustrationUrl: form.illustrationUrl || null,
          showScrollHint: form.showScrollHint,
          isVisible: form.isVisible,
          highlightedWords: highlights
            .split(",")
            .map((word) => word.trim())
            .filter(Boolean),
          buttons: primaryButtonLabel.trim()
            ? [
                {
                  label: primaryButtonLabel.trim(),
                  href: primaryButtonHref.trim() || "https://example.com",
                  isVisible: true,
                },
              ]
            : [],
        }),
      });
      setMessage("Hero saved. Public site will reflect changes on refresh.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="admin-empty">Loading hero…</p>;
  }

  return (
    <>
      <AdminPageHeader
        title="Hero"
        subtitle="Edit the first panel visitors see on the public site."
      />
      {error ? (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="admin-alert admin-alert--success" role="status">
          {message}
        </p>
      ) : null}
      <div className="admin-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <form className="admin-card" onSubmit={(event) => void onSubmit(event)}>
          <div className="admin-field">
            <label htmlFor="hero-heading">Main heading (name)</label>
            <input
              id="hero-heading"
              required
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-title">Professional title</label>
            <input
              id="hero-title"
              value={form.professionalTitle ?? ""}
              onChange={(e) =>
                setForm({ ...form, professionalTitle: e.target.value })
              }
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-lead">Lead paragraph</label>
            <textarea
              id="hero-lead"
              value={form.leadParagraph ?? ""}
              onChange={(e) => setForm({ ...form, leadParagraph: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-subtitle">Subtitle</label>
            <textarea
              id="hero-subtitle"
              value={form.subtitle ?? ""}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-desc">Description</label>
            <textarea
              id="hero-desc"
              value={form.description ?? ""}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-scroll">Scroll hint</label>
            <input
              id="hero-scroll"
              value={form.scrollHint ?? ""}
              onChange={(e) => setForm({ ...form, scrollHint: e.target.value })}
            />
          </div>
          <MediaUrlField
            label="Profile image URL"
            value={form.profileImageUrl ?? ""}
            onChange={(value) => setForm({ ...form, profileImageUrl: value })}
          />
          <MediaUrlField
            label="Illustration URL"
            value={form.illustrationUrl ?? ""}
            onChange={(value) => setForm({ ...form, illustrationUrl: value })}
          />
          <div className="admin-field">
            <label htmlFor="hero-btn-label">Primary button label</label>
            <input
              id="hero-btn-label"
              value={primaryButtonLabel}
              onChange={(e) => setPrimaryButtonLabel(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-btn-href">Primary button URL</label>
            <input
              id="hero-btn-href"
              value={primaryButtonHref}
              onChange={(e) => setPrimaryButtonHref(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="hero-highlights">Highlighted words (comma-separated)</label>
            <input
              id="hero-highlights"
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
            />
          </div>
          <label className="admin-field">
            <span>
              <input
                type="checkbox"
                checked={form.showScrollHint}
                onChange={(e) =>
                  setForm({ ...form, showScrollHint: e.target.checked })
                }
              />{" "}
              Show scroll hint
            </span>
          </label>
          <label className="admin-field">
            <span>
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
              />{" "}
              Visible on public site
            </span>
          </label>
          <button className="admin-btn admin-btn--primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save hero"}
          </button>
        </form>
        <section className="admin-card admin-preview" aria-label="Hero preview">
          <h2 style={{ fontSize: "1.1rem" }}>{form.heading || "Heading"}</h2>
          {form.professionalTitle ? <p>{form.professionalTitle}</p> : null}
          {form.leadParagraph ? <p>{form.leadParagraph}</p> : null}
          {form.subtitle ? <p>{form.subtitle}</p> : null}
          {form.description ? <p>{form.description}</p> : null}
          {form.showScrollHint && form.scrollHint ? (
            <p style={{ color: "#9ba8b6", marginTop: "1rem" }}>{form.scrollHint}</p>
          ) : null}
        </section>
      </div>
    </>
  );
}