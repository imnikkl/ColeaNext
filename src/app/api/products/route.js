import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: { inStock: true }
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("Eroare la preluarea produselor:", error);
    return NextResponse.json({ error: "A apărut o eroare pe server." }, { status: 500 });
  }
}
