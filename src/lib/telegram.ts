export async function sendTelegramMessage(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, skipped: true, reason: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing' };
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, skipped: false, data };
}

export function formatLeadTelegram(lead: { id: string; flowType: string; customerName: string; phone?: string | null; contactChannel?: string | null; leadScore: number; leadTemperature: string; suggestedReply: string; nextAction: string; note?: string | null; }) {
  return [`📩 Lead ใหม่: ${lead.leadTemperature} (${lead.leadScore}/100)`, `Flow: ${lead.flowType}`, `ลูกค้า: ${lead.customerName}`, `ติดต่อ: ${lead.phone || lead.contactChannel || '-'}`, `Note: ${lead.note || '-'}`, `Action: ${lead.nextAction}`, '', `ข้อความแนะนำ:`, lead.suggestedReply, '', `Lead ID: ${lead.id}`].join('\n');
}
