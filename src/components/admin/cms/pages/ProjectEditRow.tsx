"use client";

import { useState, type FormEvent } from "react";
import { ProjectStatus } from "@generated/prisma/enums";

type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  galleryUrls: string[] | null;
  liveUrl: string | null;
  githubUrl: string | null;
  techStack: string[] | null;
  status: ProjectStatus;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
};

function techToString(value: Project["techStack"]): string {
  if (!Array.isArray(value)) {
    return "";
  }
  return value.map((t) => (typeof t === "string" ? t : "")).filter(Boolean).join(", ");
}

function galleryToString(value: Project["galleryUrls"]): string {
  if (!Array.isArray(value)) {
    return "";
  }
  return value.filter((u) => typeof u === "string").join("\n");
}

export function ProjectEditRow({
  project,
  onSave,
  onDelete,
}: {
  project: Project;
  onSave: (
    project: Project,
    patch: {
      title: string;
      description: string;
      imageUrl: string | null;
      galleryUrls: string[];
      liveUrl: string | null;
      githubUrl: string | null;
      techStack: string[];
      status: ProjectStatus;
      isFeatured: boolean;
      isVisible: boolean;
      sortOrder: number;
    },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [imageUrl, setImageUrl] = useState(project.imageUrl ?? "");
  const [galleryUrls, setGalleryUrls] = useState(galleryToString(project.galleryUrls));
  const [liveUrl, setLiveUrl] = useState(project.liveUrl ?? "");
  const [githubUrl, setGithubUrl] = useState(project.githubUrl ?? "");
  const [techStack, setTechStack] = useState(techToString(project.techStack));
  const [status, setStatus] = useState(project.status);
  const [isFeatured, setIsFeatured] = useState(project.isFeatured);
  const [isVisible, setIsVisible] = useState(project.isVisible);
  const [sortOrder, setSortOrder] = useState(project.sortOrder);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await onSave(project, {
      title: title.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim() || null,
      galleryUrls: galleryUrls
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      liveUrl: liveUrl.trim() || null,
      githubUrl: githubUrl.trim() || null,
      techStack: techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      isFeatured,
      isVisible,
      sortOrder,
    });
  }

  return (
    <tr>
      <td colSpan={3}>
        <form onSubmit={(e) => void submit(e)} className="admin-grid">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Title"
            placeholder="Title"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-label="Description"
          />
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Cover URL"
            aria-label="Cover"
          />
          <textarea
            value={galleryUrls}
            onChange={(e) => setGalleryUrls(e.target.value)}
            placeholder="Gallery URLs"
            aria-label="Gallery"
          />
          <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} aria-label="GitHub" />
          <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} aria-label="Live URL" />
          <input value={techStack} onChange={(e) => setTechStack(e.target.value)} aria-label="Tech" />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            aria-label="Status"
          >
            {Object.values(ProjectStatus).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
            aria-label="Sort order"
          />
          <label>
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />{" "}
            Visible
          </label>
          <label>
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />{" "}
            Featured
          </label>
          <button type="submit" className="admin-btn admin-btn--primary">
            Save
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--danger"
            onClick={() => void onDelete(project.id)}
          >
            Delete
          </button>
        </form>
      </td>
    </tr>
  );
}