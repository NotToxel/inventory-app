import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const products = [
        { name: 'Laptop', sku: 'LAP-001', price_cents: 99999, stock_qty: 10 },
        { name: 'Mouse', sku: 'MOU-001', price_cents: 2999, stock_qty: 50 },
        { name: 'Keyboard', sku: 'KEY-001', price_cents: 5999, stock_qty: 30 },
        { name: 'Monitor', sku: 'MON-001', price_cents: 19999, stock_qty: 15 },
        { name: 'Headphones', sku: 'HEA-001', price_cents: 7999, stock_qty: 25 },
        { name: 'Webcam', sku: 'WEB-001', price_cents: 4999, stock_qty: 20 },
        { name: 'Microphone', sku: 'MIC-001', price_cents: 8999, stock_qty: 12 },
        { name: 'Desk Chair', sku: 'CHA-001', price_cents: 14999, stock_qty: 8 },
        { name: 'Desk Lamp', sku: 'LAM-001', price_cents: 2499, stock_qty: 40 },
        { name: 'Mousepad', sku: 'PAD-001', price_cents: 999, stock_qty: 100 },
    ];

    for (const product of products) {
        await prisma.product.upsert({
            where: { sku: product.sku },
            update: {},
            create: product,
        });
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
