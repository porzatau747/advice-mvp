import type { ProductForMatch, RecommendationInput, RecommendationItem } from './types';

const stockWeight: Record<string, number> = {
  in_stock: 20,
  low_stock: 14,
  order_1_2_days: 10,
  out_of_stock: -40,
};

function includesAny(text: string, words: string[]) {
  const lower = text.toLowerCase();
  return words.some((word) => lower.includes(word.toLowerCase()));
}

function categoryAliases(input: RecommendationInput): string[] {
  const raw = `${input.category ?? ''} ${input.deviceType ?? ''} ${input.useCase ?? ''} ${input.symptom ?? ''}`.toLowerCase();
  const aliases: string[] = [];
  if (includesAny(raw, ['notebook', 'โน้ตบุ๊ก', 'laptop', 'เรียน', 'ทำงาน', 'พกพา'])) aliases.push('notebook');
  if (includesAny(raw, ['pc', 'คอมประกอบ', 'เกม', 'gaming'])) aliases.push('pc', 'gaming gear');
  if (includesAny(raw, ['printer', 'ปริ้น', 'พิมพ์', 'หมึก'])) aliases.push('printer');
  if (includesAny(raw, ['monitor', 'จอ'])) aliases.push('monitor');
  if (includesAny(raw, ['mouse', 'keyboard', 'หูฟัง', 'gaming gear'])) aliases.push('gaming gear');
  if (includesAny(raw, ['ซ่อม', 'ช้า', 'เปิดไม่ติด', 'ไวไฟ', 'wifi'])) aliases.push('service');
  return aliases;
}

export function matchProducts(products: ProductForMatch[], input: RecommendationInput): RecommendationItem[] {
  const maxBudget = Number(input.budgetMax || 0);
  const minBudget = Number(input.budgetMin || 0);
  const aliases = categoryAliases(input);
  const useText = `${input.useCase ?? ''} ${input.targetCustomer ?? ''} ${input.symptom ?? ''}`;

  const scored = products
    .filter((p) => p.stockStatus !== 'out_of_stock')
    .map((product) => {
      let score = 0;
      const haystack = `${product.category} ${product.useCaseTags} ${product.targetCustomer} ${product.name} ${product.specs ?? ''}`;
      if (aliases.length && includesAny(haystack, aliases)) score += 34;
      if (useText && includesAny(haystack, useText.split(/[\s,/]+/).filter(Boolean))) score += 18;
      if (maxBudget > 0) {
        if (product.price <= maxBudget && product.price >= Math.max(0, minBudget - 1500)) score += 26;
        else if (product.price <= maxBudget * 1.12) score += 12;
        else score -= 18;
      }
      score += stockWeight[product.stockStatus] ?? 0;
      score += Math.min(14, product.clearancePriority * 2);
      if (product.promotionNote) score += 6;
      return { product, score };
    })
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price);

  const best = scored[0];
  const value = scored.find((x) => maxBudget === 0 || x.product.price <= maxBudget) ?? scored[1] ?? best;
  const stretch = scored.find((x) => maxBudget > 0 && x.product.price > maxBudget && x.product.price <= maxBudget * 1.25) ?? scored[2] ?? best;
  const unique = [best, value, stretch].filter(Boolean).filter((item, index, arr) => arr.findIndex((x) => x.product.id === item.product.id) === index);

  const labels: RecommendationItem['label'][] = ['เหมาะที่สุด', 'คุ้มสุดวันนี้', 'เพิ่มงบแล้วจบกว่า'];
  return unique.slice(0, 3).map((item, index) => ({
    label: labels[index],
    product: item.product,
    matchScore: Math.max(0, Math.min(100, Math.round(item.score))),
    reason: buildReason(item.product, input),
  }));
}

export function buildReason(product: ProductForMatch, input: RecommendationInput) {
  const stock = product.stockStatus === 'in_stock' ? 'มีของพร้อมเสนอ' : product.stockStatus === 'low_stock' ? 'ของเหลือน้อย ควรรีบทักแอดมิน' : 'สั่งได้ประมาณ 1–2 วัน';
  const budget = input.budgetMax ? `อยู่ในช่วงงบประมาณประมาณ ${input.budgetMax.toLocaleString('th-TH')} บาท` : 'เหมาะกับโจทย์ที่เลือก';
  return `${budget}, ${stock}${product.promotionNote ? `, ${product.promotionNote}` : ''}`;
}
