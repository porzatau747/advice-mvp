import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const [products, leads, hotLeads, latestLeads] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { leadTemperature: 'Hot' } }),
    prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
  ]);
  return NextResponse.json({ products, leads, hotLeads, latestLeads });
}
