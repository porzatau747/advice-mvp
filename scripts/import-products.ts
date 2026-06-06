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
  const skus: string[] = [];
  for (const product of products) {
    skus.push(product.sku);
    await prisma.product.upsert({ where: { sku: product.sku }, update: product, create: product });
    count += 1;
  }
  const deactivated = await prisma.product.updateMany({ where: { sku: { notIn: skus } }, data: { active: false } });
  await prisma.syncLog.create({ data: { source: csvPath, status: 'success', message: `imported=${count};deactivated=${deactivated.count}` } });
  console.log(`imported_products=${count}`);
  console.log(`deactivated_products=${deactivated.count}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
