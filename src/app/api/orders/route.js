import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request) {
  try {
    const body = await request.json();
    const { customerName, address, phone, quantity, productId, deliveryMethod, notes } = body;

    if (!customerName || !phone || !quantity || !productId) {
      return NextResponse.json({ error: "Toate câmpurile sunt obligatorii." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: parseInt(productId) }
    });

    if (!product) {
      return NextResponse.json({ error: "Produsul nu a fost găsit." }, { status: 404 });
    }

    const totalPrice = product.price * parseFloat(quantity);

    const order = await prisma.order.create({
      data: {
        customerName,
        address: address || "",
        phone,
        quantity: parseFloat(quantity),
        totalPrice,
        productId: parseInt(productId),
        deliveryMethod: deliveryMethod || "Livrare",
        notes: notes || null,
      }
    });

    return NextResponse.json({ message: "Comanda a fost plasată cu succes!", order }, { status: 201 });
  } catch (error) {
    console.error("Eroare la plasarea comenzii:", error);
    return NextResponse.json({ error: "A apărut o eroare la salvarea comenzii." }, { status: 500 });
  }
}
