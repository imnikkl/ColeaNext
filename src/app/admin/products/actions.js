"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { saveImage, removeImage } from "@/lib/uploads";
import { isAuthenticated } from "@/lib/auth";

async function guard() {
  if (!(await isAuthenticated())) {
    throw new Error("Neautorizat");
  }
}

function parseFormData(formData) {
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = parseFloat(String(formData.get("price") || ""));
  const imageUrlInput = String(formData.get("imageUrl") || "").trim();
  const inStock = formData.get("inStock") === "on";
  const image = formData.get("image");
  const hasImage = image && typeof image !== "string" && image.size > 0;

  if (!name) return { error: "Numele este obligatoriu." };
  if (!description) return { error: "Descrierea este obligatorie." };
  if (!Number.isFinite(price) || price < 0) return { error: "Prețul trebuie să fie un număr valid." };

  return { data: { name, description, price, inStock, imageUrlInput, image: hasImage ? image : null } };
}

export async function createProductAction(prevState, formData) {
  await guard();
  const parsed = parseFormData(formData);
  if (parsed.error) return { error: parsed.error };
  const { name, description, price, inStock, imageUrlInput, image } = parsed.data;

  let imageUrl = imageUrlInput || "";
  if (image) {
    try {
      imageUrl = (await saveImage(image)) || imageUrl;
    } catch (e) {
      return { error: e.message };
    }
  }

  await prisma.product.create({
    data: { name, description, price, inStock, imageUrl: imageUrl || "/images/product/placeholder.png" },
  });

  revalidatePath("/admin/products");
  revalidatePath("/admin");
  redirect("/admin/products");
}

export async function updateProductAction(prevState, formData) {
  await guard();
  const id = parseInt(String(formData.get("id") || ""), 10);
  if (!id) return { error: "ID lipsă." };
  const parsed = parseFormData(formData);
  if (parsed.error) return { error: parsed.error };
  const { name, description, price, inStock, imageUrlInput, image } = parsed.data;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return { error: "Produsul nu există." };

  let imageUrl = imageUrlInput || existing.imageUrl;
  if (image) {
    try {
      const newUrl = await saveImage(image);
      if (newUrl) {
        if (existing.imageUrl?.startsWith("/uploads/") && existing.imageUrl !== newUrl) {
          await removeImage(existing.imageUrl);
        }
        imageUrl = newUrl;
      }
    } catch (e) {
      return { error: e.message };
    }
  }

  await prisma.product.update({
    where: { id },
    data: { name, description, price, inStock, imageUrl },
  });

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/admin");
  redirect("/admin/products");
}

export async function deleteProductAction(formData) {
  await guard();
  const id = parseInt(String(formData.get("id") || ""), 10);
  if (!id) return;

  const orderCount = await prisma.order.count({ where: { productId: id } });
  if (orderCount > 0) {
    // Soft-disable: mark out of stock rather than break FK
    await prisma.product.update({
      where: { id },
      data: { inStock: false },
    });
  } else {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (existing?.imageUrl?.startsWith("/uploads/")) {
      await removeImage(existing.imageUrl);
    }
    await prisma.product.delete({ where: { id } });
  }

  revalidatePath("/admin/products");
  revalidatePath("/admin");
}
