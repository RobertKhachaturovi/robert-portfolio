"use client";

import { useState, type FormEvent } from "react";
import { SkillLevel } from "@generated/prisma/enums";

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

export function CategoryRow({
  cat,
  onSave,
  onDelete,
}: {
  cat: Category;
  onSave: (cat: Category, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [name, setName] = useState(cat.name);

  return (
    <tr>
      <td colSpan={2}>
        <div className="admin-field" style={{ marginBottom: 0 }}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label={`Category ${cat.slug}`}
          />
          <span style={{ color: "#9ba8b6", fontSize: "0.8rem" }}>{cat.slug}</span>
        </div>
      </td>
      <td>
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          onClick={() => void onSave(cat, name)}
        >
          Save
        </button>
        <button
          type="button"
          className="admin-btn admin-btn--danger"
          onClick={() => void onDelete(cat.id)}
        >
          Delete
        </button>
      </td>
    </tr>
  );
}

export function SkillRow({
  skill,
  categories,
  onSave,
  onDelete,
}: {
  skill: Skill;
  categories: Category[];
  onSave: (skill: Skill, patch: Partial<Skill> & { categoryId?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [name, setName] = useState(skill.name);
  const [categoryId, setCategoryId] = useState(skill.categoryId);
  const [level, setLevel] = useState(skill.level ?? "");
  const [description, setDescription] = useState(skill.description ?? "");
  const [iconUrl, setIconUrl] = useState(skill.iconUrl ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(skill.websiteUrl ?? "");
  const [isVisible, setIsVisible] = useState(skill.isVisible);
  const [isFeatured, setIsFeatured] = useState(skill.isFeatured);
  const [sortOrder, setSortOrder] = useState(skill.sortOrder);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await onSave(skill, {
      name,
      categoryId,
      level: level ? (level as SkillLevel) : null,
      description: description || null,
      iconUrl: iconUrl || null,
      websiteUrl: websiteUrl || null,
      isVisible,
      isFeatured,
      sortOrder,
    });
  }

  return (
    <tr>
      <td colSpan={3}>
        <form
          onSubmit={(e) => void submit(e)}
          style={{
            display: "grid",
            gap: "0.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            alignItems: "end",
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            aria-label="Skill name"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label="Category"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as SkillLevel | "")}
            aria-label="Level"
          >
            <option value="">Level</option>
            {Object.values(SkillLevel).map((v) => (
              <option key={v} value={v}>
                {v}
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
          <input
            value={iconUrl}
            onChange={(e) => setIconUrl(e.target.value)}
            placeholder="Icon URL"
            aria-label="Icon URL"
          />
          <input
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="Website URL"
            aria-label="Website URL"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            aria-label="Description"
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
            onClick={() => void onDelete(skill.id)}
          >
            Delete
          </button>
        </form>
      </td>
    </tr>
  );
}