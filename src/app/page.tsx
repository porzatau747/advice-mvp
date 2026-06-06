'use client';

import { useState } from 'react';

type Recommendation = {
  label: string;
  matchScore: number;
  reason: string;
  product: { name: string; price: number; stockStatus: string; promotionNote?: string | null; specs?: string | null };
};

const flows = [
  { id: 'buying', title: 'ช่วยเลือกโน้ตบุ๊ก / คอม', desc: 'ตอบโจทย์งบ การใช้งาน และคนใช้จริง' },
  { id: 'repair', title: 'เช็กอาการคอม / ปริ้นเตอร์', desc: 'คัดกรองอาการและนัดตรวจ/ซ่อม' },
  { id: 'promo', title: 'โปรคุ้มวันนี้', desc: 'ดันของมีโปร ของเหลือน้อย และ clearance' },
  { id: 'reserve', title: 'จองสินค้า / สั่งของรับพรุ่งนี้', desc: 'เช็กของ สั่งได้ 1–2 วัน และปิด lead' },
  { id: 'pickup', title: 'นัดรับ-ส่งเครื่องซ่อม', desc: 'เก็บพื้นที่ วัน เวลา และช่องทางติดต่อ' },
];

function stockLabel(status: string) {
  if (status === 'in_stock') return 'มีของ';
  if (status === 'low_stock') return 'เหลือน้อย';
  if (status === 'order_1_2_days') return 'สั่งได้ 1–2 วัน';
  return status;
}

export default function Home() {
  const [flowType, setFlowType] = useState('buying');
  const [form, setForm] = useState({ customerName: '', phone: '', contactChannel: '', budgetMax: '20000', useCase: 'เรียน ทำงาน เอกสาร', targetCustomer: 'ผู้ปกครองซื้อให้ลูก', deviceType: 'notebook', symptom: '', preferredTiming: 'วันนี้หรือพรุ่งนี้', deliveryPreference: 'รับเองที่ร้าน', area: '', appointmentDate: '', appointmentTime: '', note: '' });
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [leadResult, setLeadResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  function update(key: string, value: string) { setForm((old) => ({ ...old, [key]: value })); }

  async function getRecommendations() {
    setLoading(true);
    setLeadResult(null);
    const res = await fetch('/api/recommendations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, flowType, budgetMax: Number(form.budgetMax || 0) }) });
    const data = await res.json();
    setRecommendations(data.recommendations || []);
    setLoading(false);
  }

  async function submitLead() {
    setLoading(true);
    const res = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, flowType, budgetMax: Number(form.budgetMax || 0) }) });
    const data = await res.json();
    setLeadResult(data);
    setRecommendations(data.recommendations || recommendations);
    setLoading(false);
  }

  return (
    <main className="min-h-screen px-4 py-8 md:px-8">
      <section className="mx-auto max-w-6xl">
        <div className="card overflow-hidden bg-gradient-to-br from-white to-orange-50 p-7 md:p-10">
          <p className="font-bold text-red-600">Advice สามร้อยยอด</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight md:text-6xl">แอดไวซ์ช่วยเลือก</h1>
          <p className="mt-4 max-w-3xl text-lg text-stone-700">Lead Closing Web App สำหรับช่วยลูกค้าเลือกสินค้าไอที เช็กอาการซ่อม ดูโปร จองสินค้า และนัดรับ-ส่งเครื่องซ่อม แล้วส่ง Lead ให้แอดมินปิดการขายต่อ</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="/admin" className="btn btn-soft">ดูหลังบ้าน Admin</a>
            <button onClick={getRecommendations} className="btn btn-primary">เริ่มแนะนำสินค้า</button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-5">
          {flows.map((flow) => (
            <button key={flow.id} onClick={() => setFlowType(flow.id)} className={`card p-4 text-left ${flowType === flow.id ? 'ring-2 ring-red-400' : ''}`}>
              <div className="text-sm font-black text-red-600">{flow.title}</div>
              <div className="mt-2 text-xs text-stone-600">{flow.desc}</div>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_.9fr]">
          <section className="card p-6">
            <h2 className="text-2xl font-black">ข้อมูลลูกค้า / โจทย์</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div><label className="label">ชื่อลูกค้า</label><input className="input" value={form.customerName} onChange={(e) => update('customerName', e.target.value)} placeholder="เช่น คุณสมชาย" /></div>
              <div><label className="label">เบอร์โทร</label><input className="input" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="08x-xxx-xxxx" /></div>
              <div><label className="label">ช่องทางติดต่ออื่น</label><input className="input" value={form.contactChannel} onChange={(e) => update('contactChannel', e.target.value)} placeholder="LINE / Facebook" /></div>
              <div><label className="label">งบประมาณสูงสุด</label><input className="input" value={form.budgetMax} onChange={(e) => update('budgetMax', e.target.value)} /></div>
              <div><label className="label">หมวด/อุปกรณ์</label><input className="input" value={form.deviceType} onChange={(e) => update('deviceType', e.target.value)} placeholder="notebook / printer / pc" /></div>
              <div><label className="label">ใครใช้</label><input className="input" value={form.targetCustomer} onChange={(e) => update('targetCustomer', e.target.value)} /></div>
              <div className="md:col-span-2"><label className="label">ใช้งานอะไร / อาการเสีย</label><input className="input" value={flowType === 'repair' ? form.symptom : form.useCase} onChange={(e) => flowType === 'repair' ? update('symptom', e.target.value) : update('useCase', e.target.value)} placeholder="เรียน ทำงาน เล่นเกม / คอมช้า เปิดไม่ติด" /></div>
              {(flowType === 'pickup' || flowType === 'repair') && <>
                <div><label className="label">พื้นที่ / จุดรับ</label><input className="input" value={form.area} onChange={(e) => update('area', e.target.value)} /></div>
                <div><label className="label">วัน-เวลาที่สะดวก</label><input className="input" value={`${form.appointmentDate} ${form.appointmentTime}`.trim()} onChange={(e) => update('appointmentDate', e.target.value)} /></div>
              </>}
              <div><label className="label">ต้องการใช้เมื่อไหร่</label><input className="input" value={form.preferredTiming} onChange={(e) => update('preferredTiming', e.target.value)} /></div>
              <div><label className="label">รับเองหรือให้ส่ง</label><input className="input" value={form.deliveryPreference} onChange={(e) => update('deliveryPreference', e.target.value)} /></div>
              <div className="md:col-span-2"><label className="label">หมายเหตุ</label><textarea className="input min-h-24" value={form.note} onChange={(e) => update('note', e.target.value)} /></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button disabled={loading} onClick={getRecommendations} className="btn btn-soft">ดูสินค้าแนะนำ</button>
              <button disabled={loading} onClick={submitLead} className="btn btn-primary">ส่ง Lead ให้แอดมิน</button>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-2xl font-black">ผลลัพธ์สำหรับปิดการขาย</h2>
            {recommendations.length === 0 && <p className="mt-4 text-stone-600">กด “ดูสินค้าแนะนำ” เพื่อให้ระบบเลือก 3 ตัวเลือก: เหมาะที่สุด / คุ้มสุดวันนี้ / เพิ่มงบแล้วจบกว่า</p>}
            <div className="mt-4 space-y-4">
              {recommendations.map((item) => (
                <div key={item.product.name} className="rounded-2xl border border-orange-100 bg-white p-4">
                  <div className="font-black text-red-600">{item.label} · {item.matchScore}/100</div>
                  <div className="mt-1 text-lg font-black">{item.product.name}</div>
                  <div className="text-stone-700">{item.product.price.toLocaleString('th-TH')} บาท · {stockLabel(item.product.stockStatus)}</div>
                  <div className="mt-2 text-sm text-stone-600">{item.reason}</div>
                </div>
              ))}
            </div>
            {leadResult?.lead && <div className="mt-5 rounded-2xl bg-green-50 p-4 text-green-900">
              <div className="font-black">ส่ง Lead แล้ว: {leadResult.lead.leadTemperature} ({leadResult.lead.leadScore}/100)</div>
              <div className="mt-2 text-sm">Action: {leadResult.lead.nextAction}</div>
              <div className="mt-2 text-sm">ข้อความตอบกลับ: {leadResult.lead.suggestedReply}</div>
            </div>}
          </section>
        </div>
      </section>
    </main>
  );
}
