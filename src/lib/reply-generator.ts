import type { RecommendationItem } from './types';

export function generateSuggestedReply(args: {
  customerName?: string;
  flowType: string;
  useCase?: string | null;
  symptom?: string | null;
  preferredTiming?: string | null;
  recommendations?: RecommendationItem[];
}) {
  const name = args.customerName?.trim() || 'คุณลูกค้า';
  const first = args.recommendations?.[0];
  if (args.flowType === 'repair') {
    return `สวัสดีครับ${name} แอดรับเรื่องอาการ ${args.symptom || 'เครื่องมีปัญหา'} แล้วครับ แนะนำเริ่มจากเช็กอาการเบื้องต้นที่ร้านก่อน ถ้าสะดวก${args.preferredTiming ? `ช่วง ${args.preferredTiming}` : ''} ส่งรูป/คลิปอาการมาเพิ่มได้เลยครับ`;
  }
  if (args.flowType === 'pickup') {
    return `สวัสดีครับ${name} แอดรับคำขอนัดรับ-ส่งเครื่องซ่อมแล้วครับ เดี๋ยวแอดยืนยันพื้นที่และเวลาที่สะดวกกลับไป พร้อมแจ้งค่าใช้จ่ายก่อนเข้ารับครับ`;
  }
  if (first) {
    return `สวัสดีครับ${name} จากโจทย์ที่แจ้งมา แอดแนะนำ ${first.product.name} ราคา ${first.product.price.toLocaleString('th-TH')} บาท เพราะ${first.reason} ถ้าต้องการให้แอดเช็กของ/จองสินค้าให้ พิมพ์เบอร์หรือทักเพจได้เลยครับ`;
  }
  return `สวัสดีครับ${name} แอดรับข้อมูลแล้วครับ เดี๋ยวช่วยเช็กตัวเลือกที่เหมาะกับงบและการใช้งานให้ครับ`;
}

export function nextActionFor(score: number, flowType: string) {
  if (score >= 75) return flowType === 'repair' ? 'โทร/ทักกลับทันทีเพื่อรับเครื่องหรือจองคิวซ่อม' : 'ทักกลับทันทีพร้อมเสนอรุ่นหลักและจองสินค้า';
  if (score >= 45) return 'ส่งตัวเลือก 2–3 รุ่นและถามข้อมูลปิดการขายเพิ่ม';
  return 'ส่งคำถามคัดกรองเพิ่มและเสนอโปรเบา ๆ';
}
