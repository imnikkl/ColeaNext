"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { IconChevronRight, IconMenu } from "./Icons";

const LABELS = {
  admin: "Tablou de bord",
  products: "Produse",
  orders: "Comenzi",
  new: "Adăugare",
  login: "Autentificare",
};

function humanize(seg, ctx) {
  if (LABELS[seg]) return LABELS[seg];
  if (/^\d+$/.test(seg)) return `#${seg}`;
  return seg.charAt(0).toUpperCase() + seg.slice(1);
}

export default function Topbar({ onBurger }) {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);

  const crumbs = parts.map((seg, i) => {
    const href = "/" + parts.slice(0, i + 1).join("/");
    return { label: humanize(seg, parts), href, last: i === parts.length - 1 };
  });

  return (
    <header className="admin-topbar">
      <button type="button" className="admin-burger" onClick={onBurger} aria-label="Meniu">
        <IconMenu />
      </button>
      <nav className="admin-breadcrumb" aria-label="Cale">
        {crumbs.map((c, i) => (
          <span key={c.href} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            {c.last ? (
              <span className="admin-breadcrumb-item is-current">{c.label}</span>
            ) : (
              <Link href={c.href} className="admin-breadcrumb-item">
                {c.label}
              </Link>
            )}
            {!c.last && <IconChevronRight className="admin-breadcrumb-sep" />}
          </span>
        ))}
      </nav>
      <div className="admin-topbar-right">
        <ThemeToggle />
      </div>
    </header>
  );
}
