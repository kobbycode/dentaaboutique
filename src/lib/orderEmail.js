import { formatCurrency } from './currency.js';
import { DEFAULTS } from './siteConfigDefaults.js';

/**
 * Best-effort order alert via Resend when RESEND_API_KEY is configured.
 * Silently skips if email environment variables are absent.
 */
export async function sendOrderNotificationEmail({ orderId, order }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !orderId || !order) return { skipped: true };

  const from = process.env.ORDER_FROM_EMAIL || `${DEFAULTS.siteName} <onboarding@resend.dev>`;
  const ownerEmail = process.env.ORDER_NOTIFY_EMAIL || DEFAULTS.contact.email;
  const shortId = String(orderId).slice(-8).toUpperCase();
  const itemRows = (order.items || [])
    .map((item) => `<li>${item.name} (${item.size || 'Standard'}) &times; ${item.qty} — ${formatCurrency((item.price || 0) * (item.qty || 1))}</li>`)
    .join('');

  const html = `
    <h2>New Pay on Delivery Order #${shortId}</h2>
    <p><strong>Customer:</strong> ${order.firstName || ''} ${order.lastName || ''} (${order.email || 'N/A'})</p>
    ${order.phone ? `<p><strong>Phone:</strong> ${order.phone}</p>` : ''}
    <p><strong>Delivery Address:</strong> ${order.address?.line1 || ''}, ${order.address?.city || ''}, ${order.address?.country || ''}</p>
    <ul>${itemRows}</ul>
    <p><strong>Total Due on Delivery:</strong> ${formatCurrency(order.total || 0)}</p>
  `;

  const recipients = [ownerEmail].filter(Boolean);
  if (order.email && !recipients.includes(order.email)) {
    recipients.push(order.email);
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: `Order #${shortId} Confirmed (Pay on Delivery) — ${DEFAULTS.siteName}`,
        html,
      }),
    });
    return { sent: res.ok, status: res.status };
  } catch (err) {
    console.error('Order notification email failed:', err);
    return { sent: false };
  }
}
