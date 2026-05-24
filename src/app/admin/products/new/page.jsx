import AdminShell from "@/components/admin/AdminShell";
import ProductForm from "../ProductForm";
import { createProductAction } from "../actions";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Produs nou · admin" };

export default async function NewProductPage() {
  const session = await getSession();
  return (
    <AdminShell username={session.username || "admin"}>
      <header className="admin-page-head admin-reveal">
        <div className="admin-page-head-text">
          <div className="admin-page-eyebrow">catalog</div>
          <h1 className="admin-page-title">
            Adaugă <em>un produs nou</em>
          </h1>
          <p className="admin-page-subtitle">
            Completează detaliile produsului. Imaginea poate fi încărcată direct
            sau referită printr-un URL existent.
          </p>
        </div>
      </header>

      <div className="admin-panel admin-reveal">
        <ProductForm action={createProductAction} mode="create" />
      </div>
    </AdminShell>
  );
}
