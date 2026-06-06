import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';
import { parseProductsCsv } from '../src/lib/product-csv';

const prisma = new PrismaClient();
const CHUNK_SIZE = 500;

function chunks<T>(items: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function main() {
  const csvPath = resolve(process.argv[2] || 'data/products.csv');
  const csv = readFileSync(csvPath, 'utf-8');
  const products = parseProductsCsv(csv);
  const batches = chunks(products, CHUNK_SIZE);
  let count = 0;

  await prisma.$transaction(async (tx) => {
    await tx.product.deleteMany({});
    for (const batch of batches) {
      const result = await tx.product.createMany({ data: batch });
      count += result.count;
    }
    await tx.syncLog.create({ data: { source: csvPath, status: 'success', message: `bulk_replaced=${count}` } });
  }, { timeout: 120000 });

  console.log(`imported_products=${count}`);
  console.log('import_mode=bulk_replace');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
