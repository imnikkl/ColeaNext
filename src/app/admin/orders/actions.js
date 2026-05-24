"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isAuthenticated } from "@/lib/auth";
import { ALLOWED_STATUSES } from "./constants";

async function guard() {
  if (!(await isAuthenticated())) throw new Error("Neautorizat");
}

export async function updateOrderStatusAction(formData) {
  await guard();
  const id = parseInt(String(formData.get("id") || ""), 10);
  const status = String(formData.get("status") || "");
  if (!id) return { error: "ID lipsă." };
  if (!ALLOWED_STATUSES.includes(status)) return { error: "Status invalid." };

  await prisma.order.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateOrderNotesAction(prevState, formData) {
  await guard();
  const id = parseInt(String(formData.get("id") || ""), 10);
  const notes = String(formData.get("notes") || "").trim() || null;
  if (!id) return { error: "ID lipsă." };

  await prisma.order.update({
    where: { id },
    data: { notes },
  });

  revalidatePath(`/admin/orders/${id}`);
  return { ok: true, savedAt: Date.now() };
}

export async function deleteOrderAction(formData) {
  await guard();
  const id = parseInt(String(formData.get("id") || ""), 10);
  if (!id) return;
  await prisma.order.delete({ where: { id } });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

