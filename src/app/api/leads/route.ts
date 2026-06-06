import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { listActiveProducts } from '@/lib/product-feed';
import { matchProducts } from '@/lib/matching';
import { calculateLeadScore } from '@/lib/lead-scoring';
import { generateSuggestedReply, nextActionFor } from '@/lib/reply-generator';
import { formatLeadTelegram, sendTelegramMessage } from '@/lib/telegram';

const leadSchema = z.object({
  flowType: z.string().default('buying'),
  customerName: z.string().min(1, 'กรุณากรอกชื่อ'),
  phone: z.string().optional().nullable(),
  contactChannel: z.string().optional().nullable(),
  budgetMin: z.coerce.number().optional().nullable(),
  budgetMax: z.coerce.number().optional().nullable(),
  useCase: z.string().optional().nullable(),
  targetCustomer: z.string().optional().nullable(),
  deviceType: z.string().optional().nullable(),
  symptom: z.string().optional().nullable(),
  preferredTiming: z.string().optional().nullable(),
  deliveryPreference: z.string().optional().nullable(),
  area: z.string().optional().nullable(),
  appointmentDate: z.string().optional().nullable(),
  appointmentTime: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
});

export async function GET() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  return NextResponse.json({ leads });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => ({}));
  const payload = leadSchema.parse(json);
  if (!payload.phone && !payload.contactChannel) {
    return NextResponse.json({ error: 'กรุณากรอกเบอร์โทรหรือช่องทางติดต่ออย่างน้อย 1 อย่าง' }, { status: 400 });
  }
  const products = await listActiveProducts();
  const recommendations = matchProducts(products, payload);
  const { score, temperature } = calculateLeadScore({ ...payload, recommendedProductsCount: recommendations.length });
  const suggestedReply = generateSuggestedReply({ ...payload, recommendations });
  const nextAction = nextActionFor(score, payload.flowType);

  const lead = await prisma.lead.create({
    data: {
      ...payload,
      recommendedProducts: JSON.stringify(recommendations),
      leadScore: score,
      leadTemperature: temperature,
      suggestedReply,
      nextAction,
    },
  });

  const telegram = await sendTelegramMessage(formatLeadTelegram(lead));
  if (telegram.ok) {
    await prisma.lead.update({ where: { id: lead.id }, data: { telegramSentAt: new Date() } });
  }
  return NextResponse.json({ lead, recommendations, telegram });
}
