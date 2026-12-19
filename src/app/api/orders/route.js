import { NextResponse } from 'next/server';
import {
  getFirebaseAdminAuth,
  getFirebaseAdminDb,
  isFirebaseAdminConfigured,
} from '@/lib/firebaseAdmin';
import { DEFAULTS, mergeDefaults } from '@/lib/siteConfigDefaults';
import { getEffectiveUnitPrice } from '@/lib/pricing';
import { formatCurrency } from '@/lib/currency';
import { sendOrderNotificationEmail } from '@/lib/orderEmail';

export async function POST(request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { fallback: true, error: 'Server order validation is not configured.' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const {
      items = [],
      couponCode = null,
      firstName = '',
      lastName = '',
      email = '',
      phone = '',
      address = {},
    } = body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty.' }, { status: 400 });
    }
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !address?.line1?.trim() || !address?.city?.trim()) {
      return NextResponse.json({ error: 'Missing required contact or shipping fields.' }, { status: 400 });
    }

    // Bind authenticated user if Bearer token is provided
    let verifiedUid = null;
    const authHeader = request.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      try {
        const decoded = await getFirebaseAdminAuth().verifyIdToken(authHeader.slice(7));
        verifiedUid = decoded.uid;
      } catch {
        verifiedUid = null;
      }
    }

    const db = getFirebaseAdminDb();

    // Load shipping config
    let siteCfg = DEFAULTS;
    try {
      const cfgSnap = await db.collection('site_config').doc('main').get();
      if (cfgSnap.exists) siteCfg = mergeDefaults(cfgSnap.data());
    } catch {
      siteCfg = DEFAULTS;
    }

    const country = address.country || 'Ghana';
    const shippingCost = Number(
      siteCfg.shippingRates?.[country] ?? siteCfg.shippingRates?.Other ?? 0
    );

    const result = await db.runTransaction(async (tx) => {
      const verifiedItems = [];
      let subtotal = 0;

      for (const rawItem of items) {
        const rawId = String(rawItem?.id || '');
        const docId = rawId.replace(/^cms_/, '');
        const qty = Math.max(1, Math.floor(Number(rawItem?.qty) || 1));

        if (!docId) {
          throw Object.assign(new Error('Invalid product in cart.'), { status: 400 });
        }

        const prodRef = db.collection('cms_products').doc(docId);
        const prodSnap = await tx.get(prodRef);

        if (!prodSnap.exists || prodSnap.data()._deleted) {
          throw Object.assign(
            new Error(`${rawItem?.name || 'A product'} is no longer available.`),
            { status: 400 }
          );
        }

        const prod = prodSnap.data();
        if (prod.quantity != null && prod.quantity !== '') {
          const available = Number(prod.quantity);
          if (!Number.isNaN(available)) {
            if (available < qty) {
              throw Object.assign(
                new Error(`Only ${Math.max(0, available)} unit(s) of "${prod.name}" remaining in stock.`),
                { status: 400 }
              );
            }
            const remaining = available - qty;
            tx.update(prodRef, {
              quantity: remaining,
              inStock: remaining > 0,
            });
          }
        }

        const unitPrice = getEffectiveUnitPrice(prod);
        subtotal += unitPrice * qty;
        verifiedItems.push({
          id: `cms_${prodSnap.id}`,
          name: prod.name || rawItem.name || 'Product',
          price: unitPrice,
          size: rawItem.size || 'Standard',
          qty,
          palette: rawItem.palette || prod.palette || null,
          image: rawItem.image || prod.image || prod.images?.[0] || null,
        });
      }

      // Server-side coupon verification
      let verifiedCouponCode = null;
      let couponDiscount = 0;
      if (couponCode && typeof couponCode === 'string' && couponCode.trim()) {
        const normalizedCode = couponCode.trim().toUpperCase();
        const couponSnap = await tx.get(
          db
            .collection('coupons')
            .where('code', '==', normalizedCode)
            .where('active', '==', true)
        );
        const activeDocs = couponSnap.docs.filter((d) => !d.data()._deleted);
        if (activeDocs.length > 0) {
          const c = activeDocs[0].data();
          const notExpired = !c.expiresAt || new Date(c.expiresAt) >= new Date();
          const meetsMin = !c.minPurchase || subtotal >= Number(c.minPurchase);
          if (notExpired && meetsMin) {
            verifiedCouponCode = normalizedCode;
            if (c.type === 'percent') {
              couponDiscount = Math.round(((subtotal * Number(c.value || 0)) / 100) * 100) / 100;
            } else if (c.type === 'fixed') {
              couponDiscount = Math.min(Number(c.value || 0), subtotal);
            }
          }
        }
      }

      const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
      const total = discountedSubtotal + shippingCost;
      const now = new Date().toISOString();

      const orderPayload = {
        items: verifiedItems,
        subtotal,
        couponCode: verifiedCouponCode,
        couponDiscount,
        shippingCost,
        total,
        paymentMethod: 'pay_on_delivery',
        paymentStatus: 'pending_delivery',
        paystackReference: null,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: (phone || '').trim(),
        address: {
          line1: address.line1.trim(),
          city: address.city.trim(),
          country,
          zip: (address.zip || '').trim(),
        },
        userId: verifiedUid,
        status: 'processing',
        createdAt: now,
      };

      const orderRef = db.collection('orders').doc();
      tx.set(orderRef, orderPayload);

      const notifRef = db.collection('notifications').doc();
      tx.set(notifRef, {
        title: 'New Order (Pay on Delivery)',
        message: `Order #${orderRef.id.slice(-8)} from ${firstName.trim()} ${lastName.trim()} — ${formatCurrency(total)} (Pay on Delivery)`,
        type: 'order',
        link: '/admin/orders',
        read: false,
        createdAt: now,
      });

      return { orderId: orderRef.id, orderPayload };
    });

    // Best-effort email alert
    await sendOrderNotificationEmail({
      orderId: result.orderId,
      order: result.orderPayload,
    });

    return NextResponse.json({
      success: true,
      orderId: result.orderId,
      notificationCreated: true,
    });
  } catch (err) {
    const status = err?.status || 500;
    console.error('[API /orders] Error:', err);
    return NextResponse.json(
      { error: err?.message || 'Unable to create order.' },
      { status }
    );
  }
}
