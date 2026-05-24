import Link from "next/link";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import StatusBadge from "@/components/admin/StatusBadge";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatRON } from "@/services/admin-stats";
import OrderStatusControl from "./OrderStatusControl";
import OrderNotesForm from "./OrderNotesForm";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }) {
  const { id } = await params;
  const oid = parseInt(id, 10);
  if (!Number.isFinite(oid)) notFound();

  const session = await getSession();
  const order = await prisma.order.findUnique({
    where: { id: oid },
    include: { product: true },
  });
  if (!order) notFound();

  const created = new Date(order.createdAt);

  return (
    <AdminShell username={session.username || "admin"}>
      <header className="admin-page-head admin-reveal">
        <div className="admin-page-head-text">
          <div className="admin-page-eyebrow">comandă · #{order.id}</div>
          <h1 className="admin-page-title">
            {order.customerName} <em>·</em>{" "}
            <span style={{ color: "var(--a-oak-deep)" }}>{formatRON(order.totalPrice)}</span>
          </h1>
          <p className="admin-page-subtitle">
            Plasată pe{" "}
            {created.toLocaleString("ro-RO", {
              day: "2-digit",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            · {order.deliveryMethod}
          </p>
        </div>
        <div className="admin-page-head-actions">
          <Link href="/admin/orders" className="admin-btn admin-btn-ghost">
            ← Înapoi la comenzi
          </Link>
          <StatusBadge status={order.status} />
        </div>
      </header>

      <div className="admin-detail-grid admin-reveal">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title">Detalii comandă</h2>
              <p className="admin-panel-sub">Schimbă starea comenzii direct din timeline-ul de mai jos.</p>
            </div>
          </div>

          <OrderStatusControl orderId={order.id} current={order.status} />

          <hr className="admin-divider" />

          <div className="admin-rule-deco">produs</div>
          <div style={{ marginTop: 16, display: "flex", gap: 16, alignItems: "center" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 10,
                background: "var(--a-bg-soft)",
                border: "1px solid var(--a-line)",
                overflow: "hidden",
                backgroundImage: order.product?.imageUrl ? `url(${order.product.imageUrl})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1 }}>
              <div className="admin-cell-primary">{order.product?.name || `Produs #${order.productId}`}</div>
              <div className="admin-cell-secondary">
                {order.quantity} buc × {formatRON(order.product?.price || 0)} ={" "}
                <strong style={{ color: "var(--a-oak-deep)" }}>{formatRON(order.totalPrice)}</strong>
              </div>
            </div>
            <Link href={`/admin/products/${order.productId}`} className="admin-btn admin-btn-ghost admin-btn-sm">
              Vezi produsul
            </Link>
          </div>

          <hr className="admin-divider" />

          <div className="admin-rule-deco">note interne</div>
          <div style={{ marginTop: 12 }}>
            <OrderNotesForm orderId={order.id} initial={order.notes || ""} />
          </div>
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title">Client</h2>
              <p className="admin-panel-sub">Date de contact și livrare</p>
            </div>
          </div>

          <dl className="admin-kv">
            <dt>Nume</dt>
            <dd className="admin-cell-primary">{order.customerName}</dd>

            <dt>Telefon</dt>
            <dd>
              <a href={`tel:${order.phone}`} style={{ color: "var(--a-oak-deep)" }}>
                {order.phone}
              </a>
            </dd>

            <dt>Livrare</dt>
            <dd>{order.deliveryMethod}</dd>

            <dt>Adresă</dt>
            <dd>{order.address || <span style={{ color: "var(--a-ink-muted)" }}>—</span>}</dd>

            <dt>Total</dt>
            <dd>
              <strong>{formatRON(order.totalPrice)}</strong>
            </dd>
          </dl>
        </div>
      </div>
    </AdminShell>
  );
}
