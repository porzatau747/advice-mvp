export type ProductForMatch = {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string | null;
  price: number;
  compareAtPrice: number | null;
  stockStatus: string;
  stockQty: number;
  orderEtaDays: number | null;
  promotionNote: string | null;
  clearancePriority: number;
  useCaseTags: string;
  targetCustomer: string;
  specs: string | null;
  imageUrl: string | null;
};

export type RecommendationInput = {
  flowType?: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  category?: string | null;
  useCase?: string | null;
  targetCustomer?: string | null;
  deviceType?: string | null;
  symptom?: string | null;
  preferredTiming?: string | null;
};

export type RecommendationItem = {
  label: 'เหมาะที่สุด' | 'คุ้มสุดวันนี้' | 'เพิ่มงบแล้วจบกว่า';
  product: ProductForMatch;
  matchScore: number;
  reason: string;
};
