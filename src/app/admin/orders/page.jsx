import AdminShell from "@/components/admin/AdminShell";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatRON } from "@/services/admin-stats";
import OrdersTable from "./OrdersTable";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }) {
  const sp = await searchParams;
  const initialFilter = sp?.status || "all";

  const session = await getSession();
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { product: true },
  });

  const rows = orders.map((o) => ({
    id: o.id,
    customerName: o.customerName,
    phone: o.phone,
    address: o.address,
    productName: o.product?.name || `#${o.productId}`,
    quantity: o.quantity,
    totalPrice: o.totalPrice,
    totalPriceLabel: formatRON(o.totalPrice),
    status: o.status,
    deliveryMethod: o.deliveryMethod,
    createdAt: o.createdAt.toISOString(),
    createdAtLabel: new Date(o.createdAt).toLocaleString("ro-RO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <AdminShell username={session.username || "admin"}>
      <header className="admin-page-head admin-reveal">
        <div className="admin-page-head-text">
          <div className="admin-page-eyebrow">vânzări</div>
          <h1 className="admin-page-title">
            Comenzi <em>·</em> {orders.length}
          </h1>
          <p className="admin-page-subtitle">
            Toate comenzile primite din magazin. Filtrează după status,
            deschide-le pentru detalii și schimbă starea direct din panou.
          </p>
        </div>
      </header>

      <div className="admin-reveal">
        <OrdersTable rows={rows} initialFilter={initialFilter} />
      </div>
    </AdminShell>
  );
}
