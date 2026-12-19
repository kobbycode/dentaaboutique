import { formatCurrency } from './currency.js';
import { DEFAULTS } from './siteConfigDefaults.js';

const DEFAULT_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dentaahs-heritage.vercel.app';

/** Resolve a relative asset/page path into an absolute URL for sharing on WhatsApp. */
export function resolvePublicUrl(pathOrUrl, baseUrl) {
  if (!pathOrUrl || typeof pathOrUrl !== 'string') return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const origin =
    baseUrl ||
    (typeof window !== 'undefined' && window.location?.origin) ||
    DEFAULT_SITE_URL;
  const cleanOrigin = origin.replace(/\/$/, '');
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${cleanOrigin}${cleanPath}`;
}

/** Build a WhatsApp chat URL with an optional pre-filled message. */
export function buildWhatsAppUrl(baseUrl, message) {
  const cleanBase = (baseUrl || DEFAULTS.contact.whatsapp || '').trim();
  if (!cleanBase) return '#';
  if (!message) return cleanBase;
  const separator = cleanBase.includes('?') ? '&' : '?';
  return `${cleanBase}${separator}text=${encodeURIComponent(message)}`;
}

/** Format a WhatsApp inquiry message for a single product, including its picture and link. */
export function buildProductWhatsAppMessage({ product, size, qty = 1, image, productUrl }) {
  if (!product) return 'Hello! I would like to inquire about a product.';
  const priceText =
    product.priceType === 'range' && product.priceMin && product.priceMax
      ? `${formatCurrency(product.priceMin)} - ${formatCurrency(product.priceMax)}`
      : formatCurrency(product.price || 0);

  const resolvedImage = resolvePublicUrl(image || product.image || product.images?.[0]);
  const resolvedLink = resolvePublicUrl(
    productUrl || (product.slug || product.id ? `/products/${product.slug || product.id}` : null)
  );

  const lines = [
    `Hello! I would like to inquire about ordering:`,
    `• Product: ${product.name}`,
    size ? `• Size: ${size}` : null,
    `• Quantity: ${qty}`,
    `• Listed Price: ${priceText}`,
    `• Payment: Pay on Delivery`,
    resolvedImage ? `• Picture: ${resolvedImage}` : null,
    resolvedLink ? `• Product Link: ${resolvedLink}` : null,
  ].filter(Boolean);

  return lines.join('\n');
}

/** Format a WhatsApp inquiry message for cart or checkout items, including product pictures. */
export function buildCartWhatsAppMessage({
  items = [],
  subtotal = 0,
  couponCode = null,
  couponDiscount = 0,
  shippingCost = null,
  total = 0,
  customer = null,
}) {
  const itemLines = items.flatMap((item) => {
    const resolvedImage = resolvePublicUrl(item.image || item.images?.[0]);
    const summary = `• ${item.name} (${item.size || 'Standard'}) x${item.qty} — ${formatCurrency((item.price || 0) * (item.qty || 1))}`;
    return resolvedImage ? [summary, `  Picture: ${resolvedImage}`] : [summary];
  });

  const lines = [
    `Hello! I would like to inquire / place a Pay on Delivery order:`,
    '',
    ...itemLines,
    '',
    `Subtotal: ${formatCurrency(subtotal)}`,
    couponCode && couponDiscount > 0 ? `Coupon (${couponCode}): -${formatCurrency(couponDiscount)}` : null,
    shippingCost != null ? `Shipping: ${shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}` : null,
    `Total Due on Delivery: ${formatCurrency(total)}`,
  ].filter((line) => line !== null);

  if (customer) {
    const fullName = [customer.firstName, customer.lastName].filter(Boolean).join(' ').trim();
    const location = [customer.address, customer.city, customer.country].filter(Boolean).join(', ').trim();
    if (fullName || customer.phone || location) {
      lines.push('');
      if (fullName) lines.push(`Name: ${fullName}`);
      if (customer.phone) lines.push(`Phone: ${customer.phone}`);
      if (customer.email) lines.push(`Email: ${customer.email}`);
      if (location) lines.push(`Delivery Address: ${location}`);
    }
  }

  return lines.join('\n');
}
