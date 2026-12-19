import { formatCurrency } from './currency.js';

/** Compute the effective unit price for a product, accounting for range pricing and percentage discounts. */
export function getEffectiveUnitPrice(product) {
  if (!product) return 0;
  if (product.priceType === 'range' && product.priceMin != null) {
    return Number(product.priceMin) || 0;
  }
  const base = Number(product.price) || 0;
  const discount = Number(product.discountPercent) || 0;
  if (discount > 0 && discount < 100) {
    return Math.round(base * (1 - discount / 100));
  }
  return base;
}

/** Format a product's display price (single or range). */
export function formatProductPrice(product) {
  if (!product) return formatCurrency(0);
  if (product.priceType === 'range' && product.priceMin != null && product.priceMax != null) {
    return `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`;
  }
  return formatCurrency(getEffectiveUnitPrice(product));
}
