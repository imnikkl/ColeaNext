import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ProductForm from "../ProductForm";
import { updateProductAction } from "../actions";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const pid = parseInt(id, 10);
  if (!Number.isFinite(pid)) notFound();

  const session = await getSession();
  const product = await prisma.product.findUnique({ where: { id: pid } });
  if (!product) notFound();

  return (
    <AdminShell username={session.username || "admin"}>
      <header className="admin-page-head admin-reveal">
        <div className="admin-page-head-text">
          <div className="admin-page-eyebrow">catalog · editare</div>
          <h1 className="admin-page-title">
            {product.name}
          </h1>
          <p className="admin-page-subtitle">
            Modifică detaliile, prețul sau imaginea acestui produs. Schimbările
            sunt vizibile imediat pe site-ul public.
          </p>
        </div>
      </header>

      <div className="admin-panel admin-reveal">
        <ProductForm action={updateProductAction} initial={product} mode="edit" />
      </div>
    </AdminShell>
  );
}
