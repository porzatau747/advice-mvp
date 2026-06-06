import type { ProductForMatch } from './types';

export type CsvProduct = Omit<ProductForMatch, 'id'> & { active: boolean };

function parseCsvLine(line: string) {
  const out: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    const next = line[i + 1];
    if (ch === '"' && quoted && next === '"') {
      current += '"';
      i += 1;
    } else if (ch === '"') {
      quoted = !quoted;
    } else if (ch === ',' && !quoted) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

function toInt(value: string | undefined, fallback = 0) {
  if (!value) return fallback;
  const n = Number(value.replace(/,/g, ''));
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function toNullableInt(value: string | undefined) {
  if (!value) return null;
  const n = Number(value.replace(/,/g, ''));
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function toBool(value: string | undefined) {
  if (!value) return true;
  return ['true', '1', 'yes', 'y', 'active'].includes(value.toLowerCase());
}

export function parseProductsCsv(csv: string): CsvProduct[] {
  const lines = csv.replace(/^\ufeff/, '').split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith('#'));
  if (lines.length < 2) return [];
  const header = parseCsvLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = Object.fromEntries(header.map((key, index) => [key, values[index] ?? '']));
    if (!row.sku || !row.name || !row.category) throw new Error(`Missing required product field in row: ${line}`);
    return {
      sku: row.sku,
      name: row.name,
      category: row.category,
      brand: row.brand || null,
      price: toInt(row.price),
      compareAtPrice: toNullableInt(row.compareAtPrice),
      stockStatus: row.stockStatus || 'order_1_2_days',
      stockQty: toInt(row.stockQty),
      orderEtaDays: toNullableInt(row.orderEtaDays),
      promotionNote: row.promotionNote || null,
      clearancePriority: toInt(row.clearancePriority),
      useCaseTags: row.useCaseTags || '',
      targetCustomer: row.targetCustomer || '',
      specs: row.specs || null,
      imageUrl: row.imageUrl || null,
      active: toBool(row.active),
    };
  });
}
