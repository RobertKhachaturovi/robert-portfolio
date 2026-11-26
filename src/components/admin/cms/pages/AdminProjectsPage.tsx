"use client";

import { FormEvent, useEffect, useState } from "react";
import { ProjectStatus } from "@generated/prisma/enums";
import { AdminApiError, adminJson, adminVoid } from "@/components/admin/cms/admin-fetch";
import { ProjectEditRow } from "@/components/admin/cms/pages/ProjectEditRow";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";
import { MediaUrlField } from "@/components/admin/cms/MediaUrlField";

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

type ProjectForm = {
  title: string;
  description: string;
  imageUrl: string;
  galleryUrls: string;
  liveUrl: string;
  githubUrl: string;
  techStack: string;
  status: ProjectStatus;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
};

const initial: ProjectForm = {
  title: "",
  description: "",
  imageUrl: "",
  galleryUrls: "",
  liveUrl: "",
  githubUrl: "",
  techStack: "",
  status: ProjectStatus.COMPLETED,
  isFeatured: false,
  isVisible: true,
  sortOrder: 0,
};

export function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectForm>(initial);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function reload() {
    const data = await adminJson<Project[]>("/api/projects");
    setProjects(data);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void reload().catch((err) =>
      setError(err instanceof AdminApiError ? err.message : "Load failed"),
    );
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await adminJson("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          imageUrl: form.imageUrl || null,
          galleryUrls: form.galleryUrls
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          liveUrl: form.liveUrl || null,
          githubUrl: form.githubUrl || null,
          techStack: form.techStack
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          status: form.status,
          isFeatured: form.isFeatured,
          isVisible: form.isVisible,
          sortOrder: form.sortOrder,
        }),
      });
      setForm(initial);
      await reload();
      setMessage("Project created.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  async function saveProject(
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
  ) {
    setError(null);
    setMessage(null);
    try {
      await adminJson(`/api/projects/${project.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await reload();
      setMessage("Project updated.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Update failed");
    }
  }

  async function removeProject(id: string) {
    if (!window.confirm("Delete this project?")) {
      return;
    }
    await adminVoid(`/api/projects/${id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <>
      <AdminPageHeader title="Projects" subtitle="Create and manage portfolio projects." />
      {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
      {message ? <p className="admin-alert admin-alert--success">{message}</p> : null}
      <form className="admin-card" onSubmit={(e) => void onSubmit(e)}>
        <div className="admin-field">
          <label>Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Description</label>
          <textarea
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <MediaUrlField
          label="Cover image"
          value={form.imageUrl}
          onChange={(value) => setForm({ ...form, imageUrl: value })}
        />
        <div className="admin-field">
          <label>Gallery URLs (one per line)</label>
          <textarea
            value={form.galleryUrls}
            onChange={(e) => setForm({ ...form, galleryUrls: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Technologies (comma-separated)</label>
          <input
            value={form.techStack}
            onChange={(e) => setForm({ ...form, techStack: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>GitHub URL</label>
          <input
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Live URL</label>
          <input
            value={form.liveUrl}
            onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>Status</label>
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as ProjectStatus })
            }
          >
            {Object.values(ProjectStatus).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div className="admin-field">
          <label>Sort order</label>
          <input
            type="number"
            min={0}
            value={form.sortOrder}
            onChange={(e) =>
              setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
            }
          />
        </div>
        <button className="admin-btn admin-btn--primary" type="submit">
          Add project
        </button>
      </form>
      <section className="admin-card" style={{ marginTop: "1rem" }}>
        <table className="admin-table">
          <tbody>
            {projects.map((project) => (
              <ProjectEditRow
                key={project.id}
                project={project}
                onSave={saveProject}
                onDelete={removeProject}
              />
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}