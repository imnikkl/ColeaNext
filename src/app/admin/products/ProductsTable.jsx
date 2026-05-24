"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { IconSearch, IconEdit, IconTrash } from "@/components/admin/Icons";
import { deleteProductAction } from "./actions";

const FILTERS = [
  { key: "all", label: "Toate" },
  { key: "stock", label: "În stoc" },
  { key: "out", label: "Indisponibile" },
];

export default function ProductsTable({ rows }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [pendingId, setPendingId] = useState(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "stock" && !r.inStock) return false;
      if (filter === "out" && r.inStock) return false;
      if (!s) return true;
      return r.name.toLowerCase().includes(s) || r.description.toLowerCase().includes(s);
    });
  }, [rows, q, filter]);

  const onDelete = (id, hasOrders) => {
    const msg = hasOrders
      ? "Produsul are comenzi asociate și va fi marcat ca indisponibil. Continui?"
      : "Sigur dorești să ștergi acest produs?";
    if (!confirm(msg)) return;
    const fd = new FormData();
    fd.set("id", String(id));
    setPendingId(id);
    startTransition(async () => {
      await deleteProductAction(fd);
      setPendingId(null);
    });
  };

  return (
    <div className="admin-table-wrap">
      <div className="admin-table-controls">
        <div className="admin-search">
          <IconSearch className="admin-search-icon" />
          <input
            type="text"
            placeholder="Caută după nume sau descriere…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="admin-search-input"
          />
        </div>
        <div className="admin-filter-chips">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`admin-chip ${filter === f.key ? "is-active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: 64 }}>Imagine</th>
              <th>Produs</th>
              <th style={{ textAlign: "right" }}>Preț</th>
              <th>Comenzi</th>
              <th>Stoc</th>
              <th style={{ width: 100, textAlign: "right" }}>Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="admin-table-empty">
                  Nu s-au găsit produse pentru filtrul curent.
                </td>
              </tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id} style={{ opacity: pendingId === r.id ? 0.4 : 1 }}>
                <td>
                  {r.imageUrl ? (
                    <Image
                      src={r.imageUrl}
                      alt=""
                      width={44}
                      height={44}
                      className="admin-table-thumb"
                      unoptimized
                    />
                  ) : (
                    <div className="admin-table-thumb" aria-hidden="true" />
                  )}
                </td>
                <td>
                  <div className="admin-cell-primary">{r.name}</div>
                  <div className="admin-cell-secondary" style={{ maxWidth: 460, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.description}
                  </div>
                </td>
                <td style={{ textAlign: "right" }}>
                  <span className="admin-cell-num">{r.priceLabel}</span>
                </td>
                <td>
                  <span className="admin-cell-num">{r.orderCount}</span>
                </td>
                <td>
                  <span className={`admin-badge ${r.inStock ? "status-finalizata" : "tone-neutral"}`}>
                    {r.inStock ? "Disponibil" : "Indisponibil"}
                  </span>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <Link href={`/admin/products/${r.id}`} className="admin-icon-btn" aria-label="Editează">
                      <IconEdit />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(r.id, r.orderCount > 0)}
                      className="admin-icon-btn is-danger"
                      aria-label="Șterge"
                      disabled={pendingId === r.id}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
