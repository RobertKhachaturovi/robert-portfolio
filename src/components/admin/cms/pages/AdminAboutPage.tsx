"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminApiError, adminJson, adminVoid } from "@/components/admin/cms/admin-fetch";
import { AboutBlockRow } from "@/components/admin/cms/pages/AboutBlockRow";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";

type Block = {
  id: string;
  heading: string | null;
  content: string;
  highlightTerms: unknown;
  sortOrder: number;
  isVisible: boolean;
};

export function AdminAboutPage() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    heading: "",
    content: "",
    highlights: "",
  });

  async function reload() {
    const data = await adminJson<Block[]>("/api/about-blocks");
    setBlocks(data);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void reload()
      .catch((err) =>
        setError(err instanceof AdminApiError ? err.message : "Load failed"),
      )
      .finally(() => setLoading(false));
  }, []);

  async function createBlock(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await adminJson("/api/about-blocks", {
        method: "POST",
        body: JSON.stringify({
          heading: draft.heading || null,
          content: draft.content,
          highlightTerms: draft.highlights
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        }),
      });
      setDraft({ heading: "", content: "", highlights: "" });
      await reload();
      setMessage("Block created.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Create failed");
    }
  }

  async function removeBlock(id: string) {
    if (!window.confirm("Delete this about block?")) {
      return;
    }
    try {
      await adminVoid(`/api/about-blocks/${id}`, { method: "DELETE" });
      await reload();
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Delete failed");
    }
  }

  async function moveBlock(id: string, direction: "up" | "down") {
    const index = blocks.findIndex((block) => block.id === id);
    if (index < 0) {
      return;
    }
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= blocks.length) {
      return;
    }
    const ordered = [...blocks];
    const [removed] = ordered.splice(index, 1);
    ordered.splice(target, 0, removed!);
    try {
      await adminJson("/api/about-blocks", {
        method: "PUT",
        body: JSON.stringify({ orderedIds: ordered.map((b) => b.id) }),
      });
      setBlocks(ordered);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Reorder failed");
    }
  }

  if (loading) {
    return <p className="admin-empty">Loading about blocks…</p>;
  }

  return (
    <>
      <AdminPageHeader
        title="About"
        subtitle="About blocks replace legacy AboutMe paragraphs when any exist."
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
      <form className="admin-card" onSubmit={(event) => void createBlock(event)}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>New block</h2>
        <div className="admin-field">
          <label>Heading (optional)</label>
          <input
            value={draft.heading}
            onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Content</label>
          <textarea
            required
            value={draft.content}
            onChange={(e) => setDraft({ ...draft, content: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Highlight terms (comma-separated)</label>
          <input
            value={draft.highlights}
            onChange={(e) => setDraft({ ...draft, highlights: e.target.value })}
          />
        </div>
        <button className="admin-btn admin-btn--primary" type="submit">
          Add block
        </button>
      </form>
      <section className="admin-card" style={{ marginTop: "1rem" }}>
        {blocks.length === 0 ? (
          <p className="admin-empty">No about blocks yet — legacy AboutMe still shows.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Content</th>
                <th>Visible</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {blocks.map((block) => (
                <AboutBlockRow
                  key={block.id}
                  block={block}
                  onChanged={reload}
                  onDelete={removeBlock}
                  onMove={moveBlock}
                />
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}