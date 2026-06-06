export type LeadScoreInput = {
  flowType: string;
  budgetMax?: number | null;
  phone?: string | null;
  contactChannel?: string | null;
  preferredTiming?: string | null;
  symptom?: string | null;
  recommendedProductsCount?: number;
};

export function calculateLeadScore(input: LeadScoreInput) {
  let score = 20;
  if (input.phone || input.contactChannel) score += 25;
  if (input.budgetMax && input.budgetMax >= 5000) score += 15;
  if (input.preferredTiming && /วันนี้|ด่วน|พรุ่งนี้|1|2/.test(input.preferredTiming)) score += 20;
  if (input.symptom && /เปิดไม่ติด|เสีย|จอฟ้า|ปริ้นไม่ได้|ด่วน/.test(input.symptom)) score += 15;
  if ((input.recommendedProductsCount ?? 0) > 0) score += 10;
  score = Math.max(0, Math.min(100, score));
  const temperature = score >= 75 ? 'Hot' : score >= 45 ? 'Warm' : 'Cold';
  return { score, temperature };
}
