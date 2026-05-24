"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconDashboard,
  IconProducts,
  IconOrders,
  IconLogout,
  IconExternal,
} from "./Icons";
import { logoutAction } from "@/app/admin/login/actions";

const NAV = [
  { href: "/admin", label: "Tablou de bord", icon: IconDashboard, exact: true },
  { href: "/admin/products", label: "Produse", icon: IconProducts },
  { href: "/admin/orders", label: "Comenzi", icon: IconOrders },
];

export default function Sidebar({ username = "admin" }) {
  const pathname = usePathname();

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-brand">
        <span className="mark-glyph" aria-hidden="true">✦</span>
        <div>
          <p className="admin-brand-eyebrow">lemnecolea</p>
          <p className="admin-brand-title">admin</p>
        </div>
      </Link>

      <nav className="admin-nav" aria-label="Principal">
        <div className="admin-nav-section">Atelier</div>
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-link ${isActive(item) ? "is-active" : ""}`}
            >
              <Icon className="admin-nav-icon" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="admin-nav-section">Public</div>
        <Link href="/" className="admin-nav-link" target="_blank">
          <IconExternal className="admin-nav-icon" />
          <span>Vezi site-ul</span>
        </Link>
      </nav>

      <div className="admin-sidebar-foot">
        <div className="admin-user">
          <div className="admin-user-avatar">{username.charAt(0).toUpperCase()}</div>
          <div>
            <div className="admin-user-name">{username}</div>
            <div className="admin-user-role">Administrator</div>
          </div>
        </div>
        <form action={logoutAction}>
          <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm" style={{ width: "100%" }}>
            <IconLogout />
            <span>Deconectare</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
