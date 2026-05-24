const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.product.count();
  if (existing > 0) {
    console.log(`✓ Already seeded (${existing} products). Skipping.`);
    return;
  }

  const products = await Promise.all(
    [
      {
        name: "Lemn de stejar uscat",
        description:
          "Stejar uscat natural, perfect pentru șeminee și sobe. Tăiat la 33 cm, despicat manual.",
        price: 750,
        imageUrl: "/images/product/oak.jpg",
        inStock: true,
      },
      {
        name: "Fag premium",
        description:
          "Fag uscat 18 luni, ardere îndelungată cu jar consistent. Livrat în steri compacți.",
        price: 820,
        imageUrl: "/images/product/beech.jpg",
        inStock: true,
      },
      {
        name: "Mix esențe tari",
        description:
          "Combinație de stejar, fag și carpen. Cel mai vândut — randament excelent calitate-preț.",
        price: 680,
        imageUrl: "/images/product/mix.jpg",
        inStock: true,
      },
      {
        name: "Brichete rumeguș",
        description:
          "Brichete presate din rumeguș de esențe tari. 8 ore de ardere per kg.",
        price: 1200,
        imageUrl: "/images/product/briquettes.jpg",
        inStock: true,
      },
      {
        name: "Salcâm masiv",
        description:
          "Salcâm tăiat la dimensiune. Cea mai mare putere calorică din gama noastră.",
        price: 950,
        imageUrl: "/images/product/acacia.jpg",
        inStock: false,
      },
    ].map((data) => prisma.product.create({ data })),
  );

  console.log(`✓ Created ${products.length} products.`);

  const statuses = ["Nouă", "Confirmată", "În livrare", "Finalizată", "Anulată"];
  const customers = [
    { customerName: "Ion Popescu", phone: "0721 234 567", address: "Str. Florilor 12, Brașov" },
    { customerName: "Maria Ionescu", phone: "0735 891 102", address: "Bd. Decebal 45, București" },
    { customerName: "Andrei Vasilescu", phone: "0744 332 188", address: "Str. Victoriei 8, Cluj" },
    { customerName: "Elena Marin", phone: "0756 412 309", address: "Str. Mihai Eminescu 23, Iași" },
    { customerName: "Cristian Dobre", phone: "0723 998 220", address: "Aleea Castanilor 5, Sibiu" },
    { customerName: "Ana Stoica", phone: "0762 553 411", address: "Str. Lalelelor 17, Timișoara" },
    { customerName: "Mihai Georgescu", phone: "0741 200 109", address: "Str. Pădurii 2, Bacău" },
    { customerName: "Diana Radu", phone: "0728 776 543", address: "Str. Răsăritului 31, Pitești" },
  ];

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const orderPromises = [];
  for (let i = 0; i < 24; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const customer = customers[Math.floor(Math.random() * customers.length)];
    const quantity = Math.floor(Math.random() * 4) + 1;
    const status = statuses[Math.min(Math.floor(Math.random() * 7), statuses.length - 1)];
    const daysAgo = Math.floor(Math.random() * 28);
    const hoursAgo = Math.floor(Math.random() * 24);

    orderPromises.push(
      prisma.order.create({
        data: {
          customerName: customer.customerName,
          phone: customer.phone,
          address: customer.address,
          productId: product.id,
          quantity,
          totalPrice: Math.round(product.price * quantity),
          status,
          deliveryMethod: Math.random() > 0.3 ? "Livrare" : "Ridicare personală",
          notes: Math.random() > 0.7 ? "Sunați înainte de livrare." : null,
          createdAt: new Date(now - daysAgo * dayMs - hoursAgo * 60 * 60 * 1000),
        },
      }),
    );
  }

  const orders = await Promise.all(orderPromises);
  console.log(`✓ Created ${orders.length} orders.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
