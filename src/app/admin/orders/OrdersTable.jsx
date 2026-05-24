"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IconSearch, IconChevronRight } from "@/components/admin/Icons";
import StatusBadge from "@/components/admin/StatusBadge";

const FILTERS = [
  { key: "all", label: "Toate" },
  { key: "Nouă", label: "Noi" },
  { key: "Confirmată", label: "Confirmate" },
  { key: "În livrare", label: "În livrare" },
  { key: "Finalizată", label: "Finalizate" },
  { key: "Anulată", label: "Anulate" },
];

export default function OrdersTable({ rows, initialFilter = "all" }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState(initialFilter);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
      if (!s) return true;
      return (
        r.customerName.toLowerCase().includes(s) ||
        r.productName.toLowerCase().includes(s) ||
        String(r.id).includes(s) ||
        r.phone.toLowerCase().includes(s)
      );
    });
  }, [rows, q, filter]);

  const counts = useMemo(() => {
    const m = { all: rows.length };
    for (const r of rows) m[r.status] = (m[r.status] || 0) + 1;
    return m;
  }, [rows]);

  return (
    <div className="admin-table-wrap">
      <div className="admin-table-controls">
        <div className="admin-search">
          <IconSearch className="admin-search-icon" />
          <input
            type="text"
            placeholder="Caută client, produs, telefon, #ID…"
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
              onClick={() => setFilter(f.key)}
              className={`admin-chip ${filter === f.key ? "is-active" : ""}`}
            >
              {f.label}
              {counts[f.key] != null && (
                <span style={{ opacity: 0.7, marginLeft: 4 }}>· {counts[f.key]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>#</th>
              <th>Client</th>
              <th>Produs</th>
              <th style={{ textAlign: "right" }}>Cantitate</th>
              <th style={{ textAlign: "right" }}>Total</th>
              <th>Status</th>
              <th>Data</th>
              <th style={{ width: 60 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="admin-table-empty">
                  Nicio comandă pentru filtrele curente.
                </td>
              </tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id} style={{ cursor: "pointer" }}>
                <td>
                  <Link href={`/admin/orders/${r.id}`} className="admin-cell-num">
                    #{r.id}
                  </Link>
                </td>
                <td>
                  <Link href={`/admin/orders/${r.id}`} style={{ display: "block" }}>
                    <div className="admin-cell-primary">{r.customerName}</div>
                    <div className="admin-cell-secondary">{r.phone}</div>
                  </Link>
                </td>
                <td>
                  <Link href={`/admin/orders/${r.id}`} style={{ display: "block" }}>
                    <div className="admin-cell-primary">{r.productName}</div>
                    <div className="admin-cell-secondary">{r.deliveryMethod}</div>
                  </Link>
                </td>
                <td style={{ textAlign: "right" }}>
                  <span className="admin-cell-num">{r.quantity}</span>
                </td>
                <td style={{ textAlign: "right" }}>
                  <span className="admin-cell-num">{r.totalPriceLabel}</span>
                </td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>
                  <span className="admin-cell-secondary" style={{ marginTop: 0 }}>
                    {r.createdAtLabel}
                  </span>
                </td>
                <td>
                  <Link href={`/admin/orders/${r.id}`} className="admin-icon-btn" aria-label="Detalii">
                    <IconChevronRight />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
