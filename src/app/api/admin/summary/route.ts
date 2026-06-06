import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminRequestAuthorized } from '@/lib/admin-auth';

export async function GET() {
  if (!(await isAdminRequestAuthorized())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const [products, leads, hotLeads, latestLeads] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { leadTemperature: 'Hot' } }),
    prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
  ]);
  return NextResponse.json({ products, leads, hotLeads, latestLeads });
}
