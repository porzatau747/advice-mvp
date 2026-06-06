import { prisma } from './prisma';
import type { ProductForMatch } from './types';

export async function listActiveProducts(): Promise<ProductForMatch[]> {
  return prisma.product.findMany({ where: { active: true }, orderBy: [{ clearancePriority: 'desc' }, { price: 'asc' }] });
}

export async function upsertProducts(products: Omit<ProductForMatch, 'id'>[]) {
  let count = 0;
  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: product,
      create: product,
    });
    count += 1;
  }
  await prisma.syncLog.create({ data: { source: 'manual/mock', status: 'success', message: `upserted=${count}` } });
  return count;
}
