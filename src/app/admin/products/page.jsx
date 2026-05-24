import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatRON } from "@/services/admin-stats";
import { IconPlus } from "@/components/admin/Icons";
import ProductsTable from "./ProductsTable";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const session = await getSession();
  const products = await prisma.product.findMany({
    orderBy: { id: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    priceLabel: formatRON(p.price),
    imageUrl: p.imageUrl,
    inStock: p.inStock,
    orderCount: p._count.orders,
  }));

  return (
    <AdminShell username={session.username || "admin"}>
      <header className="admin-page-head admin-reveal">
        <div className="admin-page-head-text">
          <div className="admin-page-eyebrow">catalog</div>
          <h1 className="admin-page-title">
            Produse <em>·</em> {products.length}
          </h1>
          <p className="admin-page-subtitle">
            Gestionează catalogul de produse — modifică prețuri, încarcă imagini,
            activează sau dezactivează stocul.
          </p>
        </div>
        <div className="admin-page-head-actions">
          <Link href="/admin/products/new" className="admin-btn admin-btn-primary">
            <IconPlus /> Produs nou
          </Link>
        </div>
      </header>

      <div className="admin-reveal">
        <ProductsTable rows={rows} />
      </div>
    </AdminShell>
  );
}
