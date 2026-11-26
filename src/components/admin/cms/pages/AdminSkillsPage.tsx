"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CategoryRow, SkillRow } from "@/components/admin/cms/pages/SkillEditRows";
import { SkillLevel } from "@generated/prisma/enums";
import { AdminApiError, adminJson, adminVoid } from "@/components/admin/cms/admin-fetch";
import { AdminPageHeader } from "@/components/admin/cms/AdminPageHeader";
import { MediaUrlField } from "@/components/admin/cms/MediaUrlField";
import { slugify } from "@/lib/tech-stack/slug";

type Category = { id: string; name: string; slug: string; sortOrder: number; isVisible: boolean };
type Skill = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  level: SkillLevel | null;
  description: string | null;
  iconUrl: string | null;
  websiteUrl: string | null;
  sortOrder: number;
  isFeatured: boolean;
  isVisible: boolean;
  category: { id: string; name: string; slug: string };
};

export function AdminSkillsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [catDraft, setCatDraft] = useState({ name: "", slug: "" });
  const [skillDraft, setSkillDraft] = useState({
    name: "",
    categoryId: "",
    level: "" as "" | SkillLevel,
    description: "",
    iconUrl: "",
    websiteUrl: "",
    isFeatured: false,
    isVisible: true,
  });

  async function reload() {
    const [cats, stack] = await Promise.all([
      adminJson<Category[]>("/api/skill-categories"),
      adminJson<Skill[]>("/api/tech-stack"),
    ]);
    setCategories(cats);
    setSkills(stack);
    setSkillDraft((prev) => ({
      ...prev,
      categoryId: prev.categoryId || cats[0]?.id || "",
    }));
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial admin fetch
    void reload().catch((err) =>
      setError(err instanceof AdminApiError ? err.message : "Load failed"),
    );
  }, []);

  const categoryOptions = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  async function createCategory(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await adminJson("/api/skill-categories", {
        method: "POST",
        body: JSON.stringify({
          name: catDraft.name,
          slug: catDraft.slug || slugify(catDraft.name),
        }),
      });
      setCatDraft({ name: "", slug: "" });
      await reload();
      setMessage("Category created.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  async function createSkill(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await adminJson("/api/tech-stack", {
        method: "POST",
        body: JSON.stringify({
          name: skillDraft.name,
          categoryId: skillDraft.categoryId,
          level: skillDraft.level || null,
          description: skillDraft.description || null,
          iconUrl: skillDraft.iconUrl || null,
          websiteUrl: skillDraft.websiteUrl || null,
          isFeatured: skillDraft.isFeatured,
          isVisible: skillDraft.isVisible,
        }),
      });
      setSkillDraft((prev) => ({
        ...prev,
        name: "",
        description: "",
        iconUrl: "",
        websiteUrl: "",
      }));
      await reload();
      setMessage("Skill created.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed");
    }
  }

  async function removeSkill(id: string) {
    if (!window.confirm("Delete this skill?")) {
      return;
    }
    try {
      await adminVoid(`/api/tech-stack/${id}`, { method: "DELETE" });
      await reload();
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Delete failed");
    }
  }

  async function removeCategory(id: string) {
    if (!window.confirm("Delete this category?")) {
      return;
    }
    try {
      await adminVoid(`/api/skill-categories/${id}`, { method: "DELETE" });
      await reload();
    } catch (err) {
      const msg = err instanceof AdminApiError ? err.message : "Delete failed";
      setError(msg);
      setMessage(null);
    }
  }

  async function saveCategory(cat: Category, name: string) {
    setError(null);
    try {
      await adminJson(`/api/skill-categories/${cat.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim() }),
      });
      await reload();
      setMessage("Category updated.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Update failed");
    }
  }

  async function saveSkill(skill: Skill, patch: Partial<Skill> & { categoryId?: string }) {
    setError(null);
    try {
      await adminJson(`/api/tech-stack/${skill.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: patch.name?.trim() ?? skill.name,
          categoryId: patch.categoryId ?? skill.categoryId,
          level: patch.level ?? skill.level,
          description: patch.description ?? skill.description,
          iconUrl: patch.iconUrl ?? skill.iconUrl,
          websiteUrl: patch.websiteUrl ?? skill.websiteUrl,
          isFeatured: patch.isFeatured ?? skill.isFeatured,
          isVisible: patch.isVisible ?? skill.isVisible,
          sortOrder: patch.sortOrder ?? skill.sortOrder,
        }),
      });
      await reload();
      setMessage("Skill updated.");
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Update failed");
    }
  }

  return (
    <>
      <AdminPageHeader title="Skills" subtitle="Manage categories and skill cards." />
      {error ? <p className="admin-alert admin-alert--error">{error}</p> : null}
      {message ? <p className="admin-alert admin-alert--success">{message}</p> : null}
      <div className="admin-grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: "1rem" }}>
        <form className="admin-card" onSubmit={(e) => void createCategory(e)}>
          <h2 style={{ fontSize: "1rem" }}>New category</h2>
          <div className="admin-field">
            <label>Name</label>
            <input
              required
              value={catDraft.name}
              onChange={(e) => setCatDraft({ ...catDraft, name: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Slug (optional)</label>
            <input
              value={catDraft.slug}
              onChange={(e) => setCatDraft({ ...catDraft, slug: e.target.value })}
            />
          </div>
          <button className="admin-btn admin-btn--primary" type="submit">
            Add category
          </button>
        </form>
        <form className="admin-card" onSubmit={(e) => void createSkill(e)}>
          <h2 style={{ fontSize: "1rem" }}>New skill</h2>
          <div className="admin-field">
            <label>Name</label>
            <input
              required
              value={skillDraft.name}
              onChange={(e) => setSkillDraft({ ...skillDraft, name: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Category</label>
            <select
              required
              value={skillDraft.categoryId}
              onChange={(e) =>
                setSkillDraft({ ...skillDraft, categoryId: e.target.value })
              }
            >
              {categoryOptions.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field">
            <label>Level</label>
            <select
              value={skillDraft.level}
              onChange={(e) =>
                setSkillDraft({
                  ...skillDraft,
                  level: e.target.value as SkillLevel | "",
                })
              }
            >
              <option value="">—</option>
              {Object.values(SkillLevel).map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field">
            <label>Description</label>
            <textarea
              value={skillDraft.description}
              onChange={(e) =>
                setSkillDraft({ ...skillDraft, description: e.target.value })
              }
            />
          </div>
          <MediaUrlField
            label="Icon URL"
            value={skillDraft.iconUrl}
            onChange={(value) => setSkillDraft({ ...skillDraft, iconUrl: value })}
          />
          <div className="admin-field">
            <label>Website URL</label>
            <input
              value={skillDraft.websiteUrl}
              onChange={(e) =>
                setSkillDraft({ ...skillDraft, websiteUrl: e.target.value })
              }
            />
          </div>
          <button className="admin-btn admin-btn--primary" type="submit">
            Add skill
          </button>
        </form>
      </div>
      <section className="admin-card" style={{ marginBottom: "1rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>Categories</h2>
        <table className="admin-table">
          <tbody>
            {categories.map((cat) => (
              <CategoryRow
                key={cat.id}
                cat={cat}
                onSave={saveCategory}
                onDelete={removeCategory}
              />
            ))}
          </tbody>
        </table>
      </section>
      <section className="admin-card">
        <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>Skills</h2>
        <table className="admin-table">
          <tbody>
            {skills.map((skill) => (
              <SkillRow
                key={skill.id}
                skill={skill}
                categories={categoryOptions}
                onSave={saveSkill}
                onDelete={removeSkill}
              />
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}