"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconImage } from "@/components/admin/Icons";

export default function ProductForm({ action, initial, mode = "create" }) {
  const [state, formAction, pending] = useActionState(action, {});
  const [preview, setPreview] = useState(initial?.imageUrl || "");

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <form action={formAction} className="admin-form" encType="multipart/form-data">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="admin-form-full">
        <label className="admin-field">
          <span className="admin-field-label">Nume produs</span>
          <input
            name="name"
            type="text"
            required
            maxLength={120}
            defaultValue={initial?.name || ""}
            className="admin-input"
            placeholder="ex. Lemn de stejar premium"
          />
        </label>
      </div>

      <div className="admin-form-full">
        <label className="admin-field">
          <span className="admin-field-label">Descriere</span>
          <textarea
            name="description"
            required
            rows={4}
            defaultValue={initial?.description || ""}
            className="admin-textarea"
            placeholder="O descriere scurtă vizibilă pe pagina publică."
          />
        </label>
      </div>

      <label className="admin-field">
        <span className="admin-field-label">Preț (RON)</span>
        <input
          name="price"
          type="number"
          step="0.01"
          min="0"
          required
          defaultValue={initial?.price ?? ""}
          className="admin-input"
          placeholder="0.00"
        />
      </label>

      <label className="admin-field">
        <span className="admin-field-label">URL imagine (opțional)</span>
        <input
          name="imageUrl"
          type="text"
          defaultValue={initial?.imageUrl?.startsWith("/uploads/") ? "" : initial?.imageUrl || ""}
          className="admin-input"
          placeholder="/images/product/… sau https://…"
        />
      </label>

      <div className="admin-form-full">
        <span className="admin-field-label" style={{ marginBottom: 10, display: "block" }}>
          Imagine produs
        </span>
        <div className="admin-image-upload">
          <div className="admin-image-preview">
            {preview ? (
              <Image src={preview} alt="" width={140} height={140} unoptimized />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                <IconImage />
                <span>Fără imagine</span>
              </div>
            )}
          </div>
          <div className="admin-image-upload-controls">
            <input
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFile}
              className="admin-input"
            />
            <p className="admin-file-hint">
              Acceptate: JPG, PNG, WebP · max 5MB.<br />
              Dacă încarci o imagine, va înlocui URL-ul de mai sus.
            </p>
          </div>
        </div>
      </div>

      <div className="admin-form-full">
        <label className="admin-checkbox">
          <input
            type="checkbox"
            name="inStock"
            defaultChecked={initial?.inStock ?? true}
          />
          <span>Disponibil în stoc — vizibil pe site-ul public</span>
        </label>
      </div>

      {state?.error && (
        <div className="admin-form-full">
          <div className="admin-alert admin-alert-error" role="alert">
            {state.error}
          </div>
        </div>
      )}

      <div className="admin-form-foot">
        <Link href="/admin/products" className="admin-btn admin-btn-ghost">
          Anulează
        </Link>
        <div className="admin-form-foot-right">
          <button type="submit" className="admin-btn admin-btn-primary" disabled={pending}>
            {pending ? (
              <span className="admin-btn-pending">
                <span className="admin-spinner" />
                Se salvează…
              </span>
            ) : mode === "create" ? "Creează produsul" : "Salvează modificările"}
          </button>
        </div>
      </div>
    </form>
  );
}
