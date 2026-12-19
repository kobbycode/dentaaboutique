import { NextResponse } from 'next/server';
import { sendOrderNotificationEmail } from '@/lib/orderEmail';

export async function POST(request) {
  try {
    const { orderId, order } = await request.json();
    if (!orderId || !order) {
      return NextResponse.json({ error: 'Missing orderId or order payload' }, { status: 400 });
    }
    const result = await sendOrderNotificationEmail({ orderId, order });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error('[API /notify-order] Error:', err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
