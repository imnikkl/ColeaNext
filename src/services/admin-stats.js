import { prisma } from "@/lib/prisma";

const RON = new Intl.NumberFormat("ro-RO", {
  style: "currency",
  currency: "RON",
  maximumFractionDigits: 0,
});

const NUM = new Intl.NumberFormat("ro-RO");

export function formatRON(n) {
  return RON.format(n || 0);
}

export function formatNum(n) {
  return NUM.format(n || 0);
}

const CANCELLED = ["Anulată", "Anulata"];

export async function getDashboardStats() {
  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      include: { product: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany(),
  ]);

  const valid = orders.filter((o) => !CANCELLED.includes(o.status));
  const totalRevenue = valid.reduce((s, o) => s + (o.totalPrice || 0), 0);
  const newOrders = orders.filter((o) => o.status === "Nouă" || o.status === "Noua").length;
  const inStock = products.filter((p) => p.inStock).length;
  const totalProducts = products.length;
  const aov = valid.length ? totalRevenue / valid.length : 0;

  // Revenue last 30 days
  const now = new Date();
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  const revenueByDay = days.map((d) => {
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const sum = valid
      .filter((o) => o.createdAt >= d && o.createdAt < next)
      .reduce((s, o) => s + o.totalPrice, 0);
    return {
      day: d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" }),
      revenue: Math.round(sum),
    };
  });

  // Status donut
  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Top products
  const productCounts = new Map();
  for (const o of orders) {
    const id = o.productId;
    const name = o.product?.name || `#${id}`;
    const cur = productCounts.get(id) || { name, count: 0, revenue: 0 };
    cur.count += 1;
    if (!CANCELLED.includes(o.status)) cur.revenue += o.totalPrice;
    productCounts.set(id, cur);
  }
  const topProducts = Array.from(productCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6);

  return {
    totals: {
      totalRevenue,
      newOrders,
      inStock,
      totalProducts,
      aov,
      ordersCount: orders.length,
    },
    revenueByDay,
    statusData,
    topProducts,
    recentOrders,
  };
}
