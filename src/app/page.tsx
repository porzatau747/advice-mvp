'use client';

import { useState, useMemo } from 'react';

type Recommendation = {
  label: string;
  matchScore: number;
  reason: string;
  product: { name: string; price: number; stockStatus: string; promotionNote?: string | null; specs?: string | null };
};

type FlowId = 'buying' | 'repair' | 'promo' | 'reserve' | 'pickup';

const flows: { id: FlowId; title: string; desc: string; emoji: string }[] = [
  { id: 'buying', title: 'ช่วยเลือก', desc: 'โน้ตบุ๊ก / คอม', emoji: '🖥️' },
  { id: 'repair', title: 'เช็กอาการ', desc: 'คอม / ปริ้นเตอร์', emoji: '🔧' },
  { id: 'promo', title: 'โปรคุ้มวันนี้', desc: 'ของมีโปร / clearance', emoji: '🏷️' },
  { id: 'reserve', title: 'จองสินค้า', desc: 'สั่งของรับพรุ่งนี้', emoji: '📦' },
  { id: 'pickup', title: 'นัดรับ-ส่ง', desc: 'เครื่องซ่อม', emoji: '🚗' },
];

const deviceChips = ['notebook', 'PC ตั้งโต๊ะ', 'ปริ้นเตอร์', 'จอ Monitor', 'เมาส์/คีย์บอร์ด', 'หูฟัง'];
const useCaseChips = ['เรียนออนไลน์', 'ทำงานเอกสาร', 'เล่นเกม', 'ตัดต่อ/กราฟิก', 'ใช้งานทั่วไป', 'ธุรกิจ/ร้านค้า'];
const targetChips = ['ผู้ปกครองซื้อให้ลูก', 'พนักงานออฟฟิศ', 'เจ้าของร้านค้า', 'นักเรียน/นักศึกษา', 'ใช้งานที่บ้าน'];
const symptomChips = ['คอมช้า', 'เปิดไม่ติด', 'จอฟ้า', 'ไวไฟไม่ติด', 'เสียงดังผิดปกติ', 'ร้อนจัด', 'คีย์บอร์ดพัง', 'จอแตก/มีเส้น', 'ปริ้นไม่ออก', 'หมึกหมด'];
const timingChips = ['วันนี้', 'พรุ่งนี้', 'ภายในสัปดาห์นี้', 'ไม่รีบ'];
const deliveryChips = ['รับเองที่ร้าน', 'ให้ส่งที่บ้าน', 'ไม่แน่ใจ'];
const areaChips = ['สามร้อยยอด', 'ปราณบุรี', 'หัวหิน', 'กุยบุรี', 'เมืองประจวบฯ'];

const defaultForm = {
  customerName: '', phone: '', contactChannel: '', budgetMax: '20000',
  useCase: '', targetCustomer: '', deviceType: '', symptom: '',
  preferredTiming: '', deliveryPreference: '', area: '',
  appointmentDate: '', appointmentTime: '', note: '',
};

function stockLabel(status: string) {
  if (status === 'in_stock') return { text: 'มีของ', cls: 'chip-ok' };
  if (status === 'low_stock') return { text: 'เหลือน้อย', cls: 'chip-warn' };
  if (status === 'order_1_2_days') return { text: 'สั่งได้ 1–2 วัน', cls: 'chip-info' };
  return { text: status, cls: 'chip-info' };
}

function scoreColor(score: number) {
  if (score >= 75) return 'text-red-600';
  if (score >= 45) return 'text-amber-600';
  return 'text-stone-500';
}

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`chip ${active ? 'chip-active' : ''}`}>
      {label}
    </button>
  );
}

function MultiChips({ options, selected, onChange }: { options: string[]; selected: string[]; onChange: (val: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <Chip key={opt} label={opt} active={selected.includes(opt)} onClick={() => {
          onChange(selected.includes(opt) ? selected.filter((s) => s !== opt) : [...selected, opt]);
        }} />
      ))}
    </div>
  );
}

function SingleChips({ options, selected, onChange }: { options: string[]; selected: string; onChange: (val: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <Chip key={opt} label={opt} active={selected === opt} onClick={() => onChange(opt)} />
      ))}
    </div>
  );
}

export default function Home() {
  const [flowType, setFlowType] = useState<FlowId>('buying');
  const [form, setForm] = useState({ ...defaultForm });
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedUseCases, setSelectedUseCases] = useState<string[]>([]);
  const [selectedTargets, setSelectedTargets] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [leadResult, setLeadResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  function update(key: string, value: string) { setForm((old) => ({ ...old, [key]: value })); }

  function syncChips() {
    return {
      ...form,
      symptom: selectedSymptoms.join(', '),
      useCase: selectedUseCases.join(', '),
      targetCustomer: selectedTargets.join(', '),
    };
  }

  async function getRecommendations() {
    setLoading(true);
    setLeadResult(null);
    const data = syncChips();
    const res = await fetch('/api/recommendations', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, flowType, budgetMax: Number(data.budgetMax || 0) }),
    });
    const json = await res.json();
    setRecommendations(json.recommendations || []);
    setLoading(false);
  }

  async function submitLead() {
    setLoading(true);
    const data = syncChips();
    const res = await fetch('/api/leads', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, flowType, budgetMax: Number(data.budgetMax || 0) }),
    });
    const json = await res.json();
    setLeadResult(json);
    setRecommendations(json.recommendations || recommendations);
    setLoading(false);
  }

  const assessment = useMemo(() => {
    if (flowType !== 'repair' || selectedSymptoms.length === 0) return null;
    const urgent = ['เปิดไม่ติด', 'จอฟ้า', 'จอแตก/มีเส้น'];
    const hasUrgent = selectedSymptoms.some((s) => urgent.some((u) => s.includes(u)));
    return {
      level: hasUrgent ? 'เร่งด่วน' : 'ประเมินเบื้องต้น',
      levelCls: hasUrgent ? 'assess-urgent' : 'assess-normal',
      message: hasUrgent
        ? 'แนะนำให้ส่งเครื่องตรวจที่ร้านโดยเร็ว เพื่อประเมินอาการและค่าใช้จ่ายก่อนซ่อม'
        : 'อาการที่แจ้งอาจมีสาเหตุหลายอย่าง แนะนำส่งรูป/คลิปอาการเพิ่มเติมให้แอดมินช่วยประเมินเบื้องต้น',
    };
  }, [flowType, selectedSymptoms]);

  const budgetPresets = [10000, 15000, 20000, 25000, 30000, 50000];

  return (
    <main className="min-h-screen px-4 py-6 pb-20 md:px-8">
      <section className="mx-auto max-w-2xl">
        {/* Hero */}
        <div className="card-hero">
          <p className="label-brand">Advice สามร้อยยอด</p>
          <h1 className="heading-display">แอดไวซ์ช่วยเลือก</h1>
          <p className="mt-3 text-base text-stone-600 leading-relaxed">
            ช่วยเลือกสินค้า เช็กอาการซ่อม ดูโปร จองของ และนัดรับ-ส่งเครื่องซ่อม<br/>
            ส่งข้อมูลให้แอดมินตอบกลับได้ทันที
          </p>
          <div className="mt-5 flex gap-3">
            <button onClick={() => setShowForm(!showForm)} className="btn btn-primary w-full">
              {showForm ? '收起ฟอร์ม' : 'เริ่มต้นใช้งาน'}
            </button>
            <a href="/admin" className="btn btn-soft whitespace-nowrap">หลังบ้าน</a>
          </div>
        </div>

        {showForm && (<>
          {/* Flow Selector */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {flows.map((flow) => (
              <button key={flow.id} onClick={() => { setFlowType(flow.id); setRecommendations([]); setLeadResult(null); }}
                className={`flow-tab ${flowType === flow.id ? 'flow-tab-active' : ''}`}>
                <span className="text-lg">{flow.emoji}</span>
                <div>
                  <div className="text-sm font-bold">{flow.title}</div>
                  <div className="text-[11px] opacity-70">{flow.desc}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Flow-specific Form */}
          <div className="mt-4 card p-5 md:p-6">
            <h2 className="heading-section">{flows.find(f => f.id === flowType)?.title}</h2>

            {/* === BUYING FLOW === */}
            {flowType === 'buying' && (
              <div className="space-y-5">
                <FieldGroup label="อุปกรณ์ที่สนใจ">
                  <SingleChips options={deviceChips} selected={form.deviceType} onChange={(v) => update('deviceType', v)} />
                </FieldGroup>
                <FieldGroup label="ใช้งานอะไร">
                  <MultiChips options={useCaseChips} selected={selectedUseCases} onChange={setSelectedUseCases} />
                </FieldGroup>
                <FieldGroup label="ใครใช้">
                  <SingleChips options={targetChips} selected={selectedTargets[0] || ''} onChange={(v) => setSelectedTargets([v])} />
                </FieldGroup>
                <FieldGroup label="งบประมาณสูงสุด (บาท)">
                  <div className="flex flex-wrap gap-2">
                    {budgetPresets.map((b) => (
                      <button key={b} type="button" onClick={() => update('budgetMax', String(b))}
                        className={`chip ${Number(form.budgetMax) === b ? 'chip-active' : ''}`}>
                        {b.toLocaleString('th-TH')}
                      </button>
                    ))}
                  </div>
                  <input className="input mt-2" type="number" value={form.budgetMax} onChange={(e) => update('budgetMax', e.target.value)} placeholder="หรือพิมพ์งบเอง" />
                </FieldGroup>
              </div>
            )}

            {/* === REPAIR FLOW === */}
            {flowType === 'repair' && (
              <div className="space-y-5">
                <FieldGroup label="อาการที่พบ (เลือกได้หลายข้อ)">
                  <MultiChips options={symptomChips} selected={selectedSymptoms} onChange={setSelectedSymptoms} />
                </FieldGroup>
                {assessment && (
                  <div className={`assess-card ${assessment.levelCls}`}>
                    <div className="assess-badge">{assessment.level}</div>
                    <p className="mt-2 text-sm leading-relaxed">{assessment.message}</p>
                  </div>
                )}
                <FieldGroup label="สะดวกเมื่อไหร่">
                  <SingleChips options={timingChips} selected={form.preferredTiming} onChange={(v) => update('preferredTiming', v)} />
                </FieldGroup>
                <FieldGroup label="เพิ่มเติม (ไม่บังคับ)">
                  <textarea className="input min-h-20" value={form.note} onChange={(e) => update('note', e.target.value)} placeholder="เช่น ยี่ห้อ รุ่น อาการเพิ่มเติม" />
                </FieldGroup>
              </div>
            )}

            {/* === PROMO FLOW === */}
            {flowType === 'promo' && (
              <div className="space-y-5">
                <p className="text-sm text-stone-600">ดูสินค้าที่มีโปรคุ้มวันนี้ ของเหลือน้อย และ clearance ให้แอดมินช่วยเลือก</p>
                <FieldGroup label="งบประมาณสูงสุด (บาท)">
                  <div className="flex flex-wrap gap-2">
                    {budgetPresets.map((b) => (
                      <button key={b} type="button" onClick={() => update('budgetMax', String(b))}
                        className={`chip ${Number(form.budgetMax) === b ? 'chip-active' : ''}`}>
                        {b.toLocaleString('th-TH')}
                      </button>
                    ))}
                  </div>
                </FieldGroup>
                <FieldGroup label="อุปกรณ์ที่สนใจ">
                  <SingleChips options={deviceChips} selected={form.deviceType} onChange={(v) => update('deviceType', v)} />
                </FieldGroup>
              </div>
            )}

            {/* === RESERVE FLOW === */}
            {flowType === 'reserve' && (
              <div className="space-y-5">
                <FieldGroup label="อุปกรณ์ที่ต้องการจอง">
                  <SingleChips options={deviceChips} selected={form.deviceType} onChange={(v) => update('deviceType', v)} />
                </FieldGroup>
                <FieldGroup label="งบประมาณสูงสุด (บาท)">
                  <div className="flex flex-wrap gap-2">
                    {budgetPresets.map((b) => (
                      <button key={b} type="button" onClick={() => update('budgetMax', String(b))}
                        className={`chip ${Number(form.budgetMax) === b ? 'chip-active' : ''}`}>
                        {b.toLocaleString('th-TH')}
                      </button>
                    ))}
                  </div>
                </FieldGroup>
                <FieldGroup label="ใช้งานอะไร">
                  <MultiChips options={useCaseChips} selected={selectedUseCases} onChange={setSelectedUseCases} />
                </FieldGroup>
                <FieldGroup label="ต้องการใช้เมื่อไหร่">
                  <SingleChips options={timingChips} selected={form.preferredTiming} onChange={(v) => update('preferredTiming', v)} />
                </FieldGroup>
              </div>
            )}

            {/* === PICKUP FLOW === */}
            {flowType === 'pickup' && (
              <div className="space-y-5">
                <FieldGroup label="พื้นที่สะดวก">
                  <SingleChips options={areaChips} selected={form.area} onChange={(v) => update('area', v)} />
                </FieldGroup>
                <FieldGroup label="วันที่สะดวก">
                  <input className="input" type="date" value={form.appointmentDate} onChange={(e) => update('appointmentDate', e.target.value)} />
                </FieldGroup>
                <FieldGroup label="เวลาที่สะดวก">
                  <div className="flex flex-wrap gap-2">
                    {['09:00–12:00', '13:00–15:00', '15:00–18:00', 'หลัง 18:00'].map((t) => (
                      <Chip key={t} label={t} active={form.appointmentTime === t} onClick={() => update('appointmentTime', t)} />
                    ))}
                  </div>
                </FieldGroup>
                <FieldGroup label="รับ-ส่งแบบไหน">
                  <SingleChips options={deliveryChips} selected={form.deliveryPreference} onChange={(v) => update('deliveryPreference', v)} />
                </FieldGroup>
                <FieldGroup label="เพิ่มเติม (ไม่บังคับ)">
                  <textarea className="input min-h-20" value={form.note} onChange={(e) => update('note', e.target.value)} placeholder="เช่น อาการเครื่อง ยี่ห้อ รุ่น" />
                </FieldGroup>
              </div>
            )}

            {/* Contact Info (shared) */}
            <div className="mt-6 border-t border-stone-200 pt-5 space-y-4">
              <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wide">ข้อมูลติดต่อ</h3>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="label">ชื่อ</label>
                  <input className="input" value={form.customerName} onChange={(e) => update('customerName', e.target.value)} placeholder="เช่น คุณสมชาย" />
                </div>
                <div>
                  <label className="label">เบอร์โทร</label>
                  <input className="input" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="08x-xxx-xxxx" />
                </div>
                <div className="md:col-span-2">
                  <label className="label">ช่องทางติดต่ออื่น (ไม่บังคับ)</label>
                  <input className="input" value={form.contactChannel} onChange={(e) => update('contactChannel', e.target.value)} placeholder="LINE ID / Facebook" />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {(flowType !== 'pickup') && (
                <button disabled={loading} onClick={getRecommendations} className="btn btn-soft flex-1">
                  {loading ? '...' : 'ดูสินค้าแนะนำ'}
                </button>
              )}
              <button disabled={loading} onClick={submitLead} className="btn btn-primary flex-1">
                {loading ? '...' : flowType === 'pickup' ? 'ส่งคำขอนัดรับ-ส่ง' : 'ส่งข้อมูลให้แอดมิน'}
              </button>
            </div>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="mt-5 space-y-3">
              <h2 className="heading-section">สินค้าแนะนำสำหรับคุณ</h2>
              {recommendations.map((item, idx) => {
                const stock = stockLabel(item.product.stockStatus);
                return (
                  <div key={item.product.name} className={`rec-card ${idx === 0 ? 'rec-card-best' : ''}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className={`text-xs font-bold ${idx === 0 ? 'text-red-600' : 'text-stone-500'}`}>
                          {item.label}
                        </div>
                        <div className="mt-1 text-lg font-black leading-tight">{item.product.name}</div>
                      </div>
                      <div className={`text-right shrink-0 ${scoreColor(item.matchScore)}`}>
                        <div className="text-2xl font-black">{item.matchScore}</div>
                        <div className="text-[11px]">คะแนน</div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span className="text-base font-bold">{item.product.price.toLocaleString('th-TH')} บาท</span>
                      <span className={`chip-sm ${stock.cls}`}>{stock.text}</span>
                    </div>
                    <p className="mt-2 text-sm text-stone-600 leading-relaxed">{item.reason}</p>
                    {item.product.specs && <p className="mt-1 text-xs text-stone-400">{item.product.specs}</p>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Lead Result */}
          {leadResult?.lead && (
            <div className="mt-5 card p-5" style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' }}>
              <div className="flex items-center gap-2">
                <span className="text-xl">✅</span>
                <div className="font-black text-green-800">ส่งข้อมูลเรียบร้อย!</div>
              </div>
              <div className={`mt-2 text-sm font-bold ${leadResult.lead.leadTemperature === 'Hot' ? 'text-red-600' : 'text-green-700'}`}>
                {leadResult.lead.leadTemperature} ({leadResult.lead.leadScore}/100)
              </div>
              <div className="mt-2 text-sm text-stone-700">แอดมินจะ: {leadResult.lead.nextAction}</div>
              <div className="mt-3 rounded-xl bg-white/80 p-3 text-sm text-stone-700 leading-relaxed border border-green-200">
                {leadResult.lead.suggestedReply}
              </div>
              {leadResult.telegram?.ok === false && leadResult.telegram?.skipped && (
                <div className="mt-2 text-xs text-amber-600">⚠️ Telegram ยังไม่ได้ตั้งค่า (โหมด local)</div>
              )}
            </div>
          )}
        </>)}
      </section>
    </main>
  );
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
