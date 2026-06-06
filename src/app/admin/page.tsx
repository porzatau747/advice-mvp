import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { isAdminRequestAuthorized } from '@/lib/admin-auth';

export default async function AdminPage() {
  if (!(await isAdminRequestAuthorized())) redirect('/admin/login');
  const [products, leads, hotLeads, latestLeads] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { leadTemperature: 'Hot' } }),
    prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 30 }),
  ]);

  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      <section className="mx-auto max-w-6xl">
        <a href="/" className="text-sm font-bold text-red-600">← กลับหน้าเว็บลูกค้า</a>
        <h1 className="mt-3 text-4xl font-black">Advice Match Admin</h1>
        <p className="mt-2 text-stone-600">หลังบ้าน MVP สำหรับดู Lead และข้อมูลปิดการขาย</p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="card p-5"><div className="text-sm text-stone-500">สินค้า active</div><div className="text-3xl font-black">{products}</div></div>
          <div className="card p-5"><div className="text-sm text-stone-500">Lead ทั้งหมด</div><div className="text-3xl font-black">{leads}</div></div>
          <div className="card p-5"><div className="text-sm text-stone-500">Hot Lead</div><div className="text-3xl font-black text-red-600">{hotLeads}</div></div>
        </div>

        <div className="card mt-6 overflow-hidden">
          <div className="border-b border-stone-100 p-5"><h2 className="text-2xl font-black">Lead ล่าสุด</h2></div>
          <div className="divide-y divide-stone-100">
            {latestLeads.length === 0 && <div className="p-5 text-stone-600">ยังไม่มี Lead</div>}
            {latestLeads.map((lead) => (
              <div key={lead.id} className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-black text-red-700">{lead.leadTemperature} {lead.leadScore}/100</span>
                  <span className="font-black">{lead.customerName}</span>
                  <span className="text-sm text-stone-500">{lead.flowType}</span>
                </div>
                <div className="mt-2 text-sm text-stone-700">ติดต่อ: {lead.phone || lead.contactChannel || '-'}</div>
                <div className="mt-2 text-sm text-stone-700">Action: {lead.nextAction}</div>
                <div className="mt-2 rounded-xl bg-orange-50 p-3 text-sm text-stone-700">{lead.suggestedReply}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
