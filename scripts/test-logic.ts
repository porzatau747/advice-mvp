import { matchProducts } from '../src/lib/matching';
import { calculateLeadScore } from '../src/lib/lead-scoring';
import type { ProductForMatch } from '../src/lib/types';

const products: ProductForMatch[] = [
  { id: '1', sku: 'NB', name: 'Notebook เรียน', category: 'notebook', brand: 'A', price: 15990, compareAtPrice: null, stockStatus: 'in_stock', stockQty: 2, orderEtaDays: null, promotionNote: null, clearancePriority: 1, useCaseTags: 'เรียน ทำงาน notebook', targetCustomer: 'ผู้ปกครอง นักเรียน', specs: null, imageUrl: null },
  { id: '2', sku: 'PR', name: 'Printer WiFi', category: 'printer', brand: 'B', price: 5990, compareAtPrice: null, stockStatus: 'in_stock', stockQty: 2, orderEtaDays: null, promotionNote: null, clearancePriority: 1, useCaseTags: 'printer wifi', targetCustomer: 'ออฟฟิศ', specs: null, imageUrl: null },
  { id: '3', sku: 'SVC', name: 'ซ่อมคอมช้า', category: 'service', brand: 'Advice', price: 490, compareAtPrice: null, stockStatus: 'in_stock', stockQty: 99, orderEtaDays: null, promotionNote: null, clearancePriority: 0, useCaseTags: 'ซ่อม คอมช้า service', targetCustomer: 'คนเอาเครื่องมาซ่อม', specs: null, imageUrl: null },
];

const recs = matchProducts(products, { budgetMax: 20000, useCase: 'เรียน ทำงาน', targetCustomer: 'ผู้ปกครอง', deviceType: 'notebook' });
if (recs.length === 0 || recs[0].product.category !== 'notebook') {
  throw new Error('matching failed to prioritize notebook');
}
const score = calculateLeadScore({ flowType: 'buying', budgetMax: 20000, phone: '0812345678', preferredTiming: 'วันนี้', recommendedProductsCount: recs.length });
if (score.temperature !== 'Hot') {
  throw new Error(`expected Hot lead, got ${score.temperature}`);
}
console.log('logic_tests_passed', { first: recs[0].product.name, score });
