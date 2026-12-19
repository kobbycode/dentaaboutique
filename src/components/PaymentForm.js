'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/currency';
import { useSiteConfig } from '@/lib/siteConfig';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export default function PaymentForm({ amount, onSuccess, whatsappHref }) {
  const { config: siteCfg } = useSiteConfig();
  const [processing, setProcessing] = useState(false);

  const resolvedWhatsAppHref =
    whatsappHref ||
    buildWhatsAppUrl(
      siteCfg.contact.whatsapp,
      `Hello! I would like to inquire about placing a Pay on Delivery order (${formatCurrency(amount)}).`
    );

  const handlePayOnDelivery = async () => {
    setProcessing(true);
    try {
      await onSuccess({
        paymentMethod: 'pay_on_delivery',
        paymentStatus: 'pending_delivery',
        reference: `POD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        status: 'pending_delivery',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.06]">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-serif text-lg font-bold text-white">Payment</h2>
        <span className="px-2.5 py-1 rounded-full text-[9px] tracking-[0.18em] uppercase font-semibold bg-gold/15 text-gold border border-gold/25">
          Pay on Delivery
        </span>
      </div>

      <div className="mb-4 px-4 py-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08] space-y-1.5">
        <div className="flex items-center gap-2 text-white/80 text-sm font-medium">
          <svg className="w-4 h-4 text-gold flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span>Cash or Mobile Money on Delivery</span>
        </div>
        <p className="text-xs text-white/45 leading-relaxed">
          No online payment is charged now. Confirm your order below or inquire directly on WhatsApp and pay when your items are delivered.
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={handlePayOnDelivery}
          disabled={processing}
          className={`w-full py-3.5 rounded-xl text-xs tracking-[0.2em] transition-all ${
            processing
              ? 'bg-white/[0.08] text-white/30 cursor-not-allowed'
              : 'btn-gold'
          }`}
        >
          {processing ? 'Placing Order...' : `Confirm Order · Pay on Delivery (${formatCurrency(amount)})`}
        </button>

        <a
          href={resolvedWhatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3.5 rounded-xl text-xs tracking-[0.2em] uppercase font-medium flex items-center justify-center gap-2.5 bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-all"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          <span>Inquire on WhatsApp</span>
        </a>
      </div>

      <p className="mt-4 text-[10px] text-white/30 text-center">
        Online card payments are currently paused — all orders are Pay on Delivery or confirmed via WhatsApp.
      </p>
    </div>
  );
}
