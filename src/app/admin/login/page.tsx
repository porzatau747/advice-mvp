'use client';

import { useState } from 'react';

export default function AdminLoginPage() {
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function login() {
    setLoading(true);
    setError('');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
    if (res.ok) window.location.href = '/admin';
    else setError('รหัสหลังบ้านไม่ถูกต้อง');
    setLoading(false);
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <section className="card mx-auto max-w-md p-7">
        <p className="font-bold text-red-600">Advice Match Admin</p>
        <h1 className="mt-2 text-3xl font-black">เข้าสู่หลังบ้าน</h1>
        <p className="mt-2 text-sm text-stone-600">กรอก ADMIN_API_KEY เพื่อดู Lead ลูกค้า</p>
        <div className="mt-5">
          <label className="label">Admin Key</label>
          <input className="input" type="password" value={key} onChange={(e) => setKey(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') login(); }} />
        </div>
        {error && <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</div>}
        <button disabled={loading} onClick={login} className="btn btn-primary mt-5 w-full">เข้าสู่ระบบ</button>
      </section>
    </main>
  );
}
