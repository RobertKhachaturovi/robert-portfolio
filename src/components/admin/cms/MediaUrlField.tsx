"use client";

import { useRef, useState } from "react";
import { AdminApiError, uploadAdminMedia } from "@/components/admin/cms/admin-fetch";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function MediaUrlField({ label, value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFileChange(file: File | undefined) {
    if (!file) {
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const url = await uploadAdminMedia(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-media-row">
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://… or upload"
        />
        <button
          type="button"
          className="admin-btn"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          hidden
          onChange={(event) => void onFileChange(event.target.files?.[0])}
        />
      </div>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" />
      ) : null}
      {error ? (
        <p className="admin-alert admin-alert--error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}