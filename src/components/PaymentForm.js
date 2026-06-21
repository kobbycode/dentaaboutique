'use client';

import { useState, useEffect } from 'react';
import { PaystackButton } from 'react-paystack';
import { formatCurrency } from '@/lib/currency';
import { useSiteConfig } from '@/lib/siteConfig';

export default function PaymentForm({ amount, email, onSuccess }) {
  const { config: siteCfg } = useSiteConfig();
  const [processing, setProcessing] = useState(false);

  const paystackKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '';
  const isDemoKey = !paystackKey || paystackKey === 'pk_test_demo';

  const [reference, setReference] = useState('');

  useEffect(() => {
    setReference(`DENT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  }, []);

  const config = {
    reference,
    email: email || siteCfg.contact.email,
    amount: amount * 100,
    publicKey: paystackKey || 'pk_test_demo',
    currency: 'GHS', // Paystack requires GHS for Ghana transactions
  };

  const handleSuccess = (reference) => {
    setProcessing(false);
    onSuccess(reference);
  };

  const handleClose = () => {
    setProcessing(false);
  };

  const componentProps = {
    ...config,
    text: processing ? 'Processing...' : `Pay ${formatCurrency(amount)}`,
    onClick: () => setProcessing(true),
    onSuccess: handleSuccess,
    onClose: handleClose,
    className: `w-full py-3.5 rounded-xl text-xs tracking-[0.2em] transition-all ${
      processing
        ? 'bg-white/[0.08] text-white/30 cursor-not-allowed'
        : 'btn-gold'
    }`,
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.06]">
      <h2 className="font-serif text-lg font-bold text-white mb-5">Payment</h2>

      <div className="mb-4 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg className="w-10 h-6" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="24" rx="4" fill="#0BA4DB" />
              <path d="M11 8h5l-3.5 8H7.5L11 8zM17 8h3.5l-2 8H15l2-8zM24 8h-3l2 8h3l-2-8zM33 8h-2.5l-2.5 8h3l1.5-5 1 5h3L33 8z" fill="white" />
            </svg>
            <svg className="w-10 h-6" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="24" rx="4" fill="#E61E24" />
              <circle cx="16" cy="12" r="7" fill="white" />
              <circle cx="24" cy="12" r="7" fill="#F99E1A" />
            </svg>
            <svg className="w-10 h-6" viewBox="0 0 40 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="24" rx="4" fill="#1A1F71" />
              <path d="M17 8h-2l-2.5 8h2l.5-1.5h3L19 16h2L17 8zm-3 4.5l1-3 1 3h-2zM24 8h-2l2.5 8h2L24 8zM29 8l-2 5-1-3v-2h-3l.5 2h-1l-.5-2h-3l2.5 8h2l-1.5-5 1 3 1.5-4.5L24 16h2l2.5-8H29z" fill="white" />
            </svg>
          </div>
          <span className="text-[10px] text-white/30">GHS</span>
        </div>
      </div>

      <div className="mb-4 px-4 py-3 rounded-xl bg-green-500/5 border border-green-500/10 text-green-400/70 text-[10px] flex items-center gap-2">
        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Secured by Paystack &mdash; pay with card, mobile money, or bank transfer</span>
      </div>

      {isDemoKey ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              setProcessing(true);
              // Simulate a brief processing delay then call onSuccess with a fake reference
              setTimeout(() => {
                const fakeRef = {
                  reference: `DEMO-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
                  status: 'success',
                  message: 'Simulated payment approved',
                };
                setProcessing(false);
                onSuccess(fakeRef);
              }, 1200);
            }}
            disabled={processing}
            className={`w-full py-3.5 rounded-xl text-xs tracking-[0.2em] transition-all ${
              processing
                ? 'bg-white/[0.08] text-white/30 cursor-not-allowed'
                : 'btn-gold'
            }`}
          >
            {processing ? 'Processing...' : `Simulate Payment · ${formatCurrency(amount)}`}
          </button>
          <p className="text-amber-400/70 text-[10px] text-center leading-relaxed">
            Demo mode — no real charge. Add <code className="font-mono bg-white/5 px-1 rounded">NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY</code> to enable live payments.
          </p>
        </div>
      ) : (
        <PaystackButton {...componentProps} />
      )}

      <div className="mt-4 flex items-center gap-2 text-[10px] text-white/20 justify-center">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <span>256-bit SSL encrypted &middot; Powered by Paystack</span>
      </div>
    </div>
  );
}
