import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import StatCard from "@/components/admin/StatCard";
import RevenueChart from "@/components/admin/RevenueChart";
import StatusDonut from "@/components/admin/StatusDonut";
import TopProductsBar from "@/components/admin/TopProductsBar";
import StatusBadge from "@/components/admin/StatusBadge";
import { getDashboardStats, formatRON, formatNum } from "@/services/admin-stats";
import { getSession } from "@/lib/auth";
import { IconRevenue, IconBag, IconBox, IconAvg, IconChevronRight } from "@/components/admin/Icons";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  const stats = await getDashboardStats();

  const { totals, revenueByDay, statusData, topProducts, recentOrders } = stats;

  return (
    <AdminShell username={session.username || "admin"}>
      <header className="admin-page-head admin-reveal">
        <div className="admin-page-head-text">
          <div className="admin-page-eyebrow">tablou de bord</div>
          <h1 className="admin-page-title">
            Bună dimineața, <em>atelier</em>.
          </h1>
          <p className="admin-page-subtitle">
            O privire de ansamblu asupra comenzilor, veniturilor și produselor.
            Numerele se actualizează în timp real din baza de date.
          </p>
        </div>
        <div className="admin-page-head-actions">
          <Link href="/admin/orders" className="admin-btn admin-btn-ghost">
            Vezi comenzile
          </Link>
          <Link href="/admin/products/new" className="admin-btn admin-btn-primary">
            Produs nou
            <span className="admin-btn-arrow">→</span>
          </Link>
        </div>
      </header>

      <section className="admin-stat-grid">
        <StatCard
          label="Venituri totale"
          value={formatRON(totals.totalRevenue)}
          icon={IconRevenue}
          featured
        />
        <StatCard
          label="Comenzi noi"
          value={formatNum(totals.newOrders)}
          deltaLabel="în așteptare"
          icon={IconBag}
        />
        <StatCard
          label="Produse în stoc"
          value={`${totals.inStock}/${totals.totalProducts}`}
          icon={IconBox}
        />
        <StatCard
          label="Valoare medie comandă"
          value={formatRON(totals.aov)}
          icon={IconAvg}
        />
      </section>

      <section className="admin-dash-grid admin-reveal">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title">Venituri · ultimele 30 zile</h2>
              <p className="admin-panel-sub">Excluse comenzile anulate</p>
            </div>
          </div>
          <RevenueChart data={revenueByDay} />
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title">Distribuție status</h2>
              <p className="admin-panel-sub">{totals.ordersCount} comenzi totale</p>
            </div>
          </div>
          {statusData.length ? (
            <StatusDonut data={statusData} />
          ) : (
            <div className="admin-empty-state">
              <h3>Încă fără comenzi</h3>
              <p>Vor apărea aici pe măsură ce primești comenzi.</p>
            </div>
          )}
        </div>
      </section>

      <section className="admin-dash-grid-3 admin-reveal" style={{ marginTop: 20 }}>
        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title">Topul produselor</h2>
              <p className="admin-panel-sub">După numărul de comenzi</p>
            </div>
          </div>
          <TopProductsBar data={topProducts} />
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title">Ultimele comenzi</h2>
              <p className="admin-panel-sub">Cele mai recente 6 înregistrări</p>
            </div>
            <Link href="/admin/orders" className="admin-btn admin-btn-ghost admin-btn-sm">
              Toate <IconChevronRight />
            </Link>
          </div>

          {recentOrders.length ? (
            <div className="admin-recent">
              {recentOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="admin-recent-item"
                  style={{ cursor: "pointer" }}
                >
                  <div className="admin-recent-avatar">
                    {o.customerName?.charAt(0).toUpperCase() || "?"}
                  </div>
                  <div>
                    <div className="admin-recent-name">{o.customerName}</div>
                    <div className="admin-recent-meta">
                      {o.product?.name || `#${o.productId}`} · {o.quantity} buc ·{" "}
                      {new Date(o.createdAt).toLocaleDateString("ro-RO", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                    <div className="admin-recent-amount">{formatRON(o.totalPrice)}</div>
                    <StatusBadge status={o.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">
              <h3>Niciun rezultat</h3>
              <p>Aici vor apărea comenzile pe măsură ce sosesc.</p>
            </div>
          )}
        </div>
      </section>
    </AdminShell>
  );
}
