import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { parseProductsCsv } from '../src/lib/product-csv';

const prisma = new PrismaClient();

async function main() {
  const csvPath = resolve(process.argv[2] || 'data/products.csv');
  const csv = readFileSync(csvPath, 'utf-8');
  const products = parseProductsCsv(csv);
  let count = 0;
  for (const product of products) {
    await prisma.product.upsert({ where: { sku: product.sku }, update: product, create: product });
    count += 1;
  }
  await prisma.syncLog.create({ data: { source: csvPath, status: 'success', message: `imported=${count}` } });
  console.log(`imported_products=${count}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
