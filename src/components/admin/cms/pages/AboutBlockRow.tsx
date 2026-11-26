"use client";

import { useState, type FormEvent } from "react";
import { AdminApiError, adminJson } from "@/components/admin/cms/admin-fetch";

type Block = {
  id: string;
  heading: string | null;
  content: string;
  highlightTerms: unknown;
  sortOrder: number;
  isVisible: boolean;
};

function termsToString(value: unknown): string {
  if (!Array.isArray(value)) {
    return "";
  }
  return value
    .map((t) => (typeof t === "string" ? t.trim() : ""))
    .filter(Boolean)
    .join(", ");
}

export function AboutBlockRow({
  block,
  onChanged,
  onDelete,
  onMove,
}: {
  block: Block;
  onChanged: () => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onMove: (id: string, direction: "up" | "down") => Promise<void>;
}) {
  const [heading, setHeading] = useState(block.heading ?? "");
  const [content, setContent] = useState(block.content);
  const [highlights, setHighlights] = useState(termsToString(block.highlightTerms));
  const [isVisible, setIsVisible] = useState(block.isVisible);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    try {
      await adminJson(`/api/about-blocks/${block.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          heading: heading.trim() || null,
          content: content.trim(),
          highlightTerms: highlights
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          isVisible,
        }),
      });
      await onChanged();
      setSaved(true);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  return (
    <tr>
      <td colSpan={3}>
        <form onSubmit={(e) => void save(e)}>
          {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
          {saved ? <p className="admin-alert admin-alert--success">Saved</p> : null}
          <div className="admin-field">
            <label>Heading</label>
            <input value={heading} onChange={(e) => setHeading(e.target.value)} />
          </div>
          <div className="admin-field">
            <label>Content</label>
            <textarea
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label>Highlights (comma-separated)</label>
            <input
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
            />
          </div>
          <label>
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />{" "}
            Visible on public site
          </label>
          <div style={{ display: "flex", gap: "0.35rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
            <button type="submit" className="admin-btn admin-btn--primary">
              Save block
            </button>
            <button type="button" className="admin-btn" onClick={() => void onMove(block.id, "up")}>
              Up
            </button>
            <button type="button" className="admin-btn" onClick={() => void onMove(block.id, "down")}>
              Down
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={() => void onDelete(block.id)}
            >
              Delete
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}