import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listActiveProducts } from '@/lib/product-feed';
import { matchProducts } from '@/lib/matching';

const schema = z.object({
  flowType: z.string().optional(),
  budgetMin: z.coerce.number().optional().nullable(),
  budgetMax: z.coerce.number().optional().nullable(),
  category: z.string().optional().nullable(),
  useCase: z.string().optional().nullable(),
  targetCustomer: z.string().optional().nullable(),
  deviceType: z.string().optional().nullable(),
  symptom: z.string().optional().nullable(),
  preferredTiming: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const input = schema.parse(body);
  const products = await listActiveProducts();
  const recommendations = matchProducts(products, input);
  return NextResponse.json({ recommendations });
}
