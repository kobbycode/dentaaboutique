'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const faqCategories = [
  {
    category: 'Orders & Customisation',
    items: [
      { question: 'How do I place an order?', answer: 'Browse our collection, select your preferred size and quantity, and add items to your cart. Proceed to checkout to place a Pay on Delivery order, or click "Inquire on WhatsApp" on any product, cart, or checkout page to order directly with our team.' },
      { question: 'Can I customise a kente design?', answer: 'Yes! Visit our Bespoke page to tell us about your vision. Our master weavers will work with you to create a one-of-a-kind piece tailored to your preferences.' },
      { question: 'Do you offer made-to-order pieces?', answer: 'Many of our featured pieces are made-to-order. The estimated production time is displayed on each product page. Bespoke commissions typically take 4–8 weeks depending on complexity.' },
    ],
  },
  {
    category: 'Shipping & Delivery',
    items: [
      { question: 'Do you ship internationally?', answer: 'Yes, we ship worldwide. We deliver to Ghana, Nigeria, the United States, the United Kingdom, South Africa, and many other destinations.' },
      { question: 'How long does delivery take?', answer: 'Domestic orders within Ghana take 3–7 business days. International orders take 10–21 business days depending on the destination and customs clearance.' },
      { question: 'How can I track my order?', answer: 'Registered users can view their order status in the Account section. You will also receive email updates when your order is dispatched.' },
      { question: 'What are the shipping costs?', answer: 'Shipping costs are calculated at checkout based on your delivery destination and the weight of your order. You will see the exact fee before confirming payment.' },
    ],
  },
  {
    category: 'Payments',
    items: [
      { question: 'What payment methods do you accept?', answer: 'All orders are currently Pay on Delivery (cash or mobile money upon delivery). You can also inquire or confirm your order directly with us on WhatsApp.' },
      { question: 'Do I have to pay online before delivery?', answer: 'No. Online card payments are currently paused, so you will not be charged at checkout — you pay only when your order arrives.' },
      { question: 'Do you offer payment plans?', answer: 'For bespoke commissions, we offer a flexible payment structure — a deposit to begin weaving and the balance upon completion. Contact us for details.' },
    ],
  },
  {
    category: 'Returns & Exchanges',
    items: [
      { question: 'What is your return policy?', answer: 'We accept returns within 14 days of delivery for unworn, unaltered items in their original packaging. Made-to-order and bespoke pieces are non-refundable unless defective.' },
      { question: 'How do I initiate a return?', answer: 'Contact us via WhatsApp or email with your order number and reason for return. Our team will guide you through the process.' },
      { question: 'Who pays for return shipping?', answer: 'Return shipping costs are borne by the customer unless the item is defective or we made an error with your order.' },
    ],
  },
  {
    category: 'Product Care',
    items: [
      { question: 'How do I care for my kente cloth?', answer: 'Hand wash gently in cold water with mild detergent. Avoid wringing or twisting. Dry in the shade away from direct sunlight. Iron on low heat while slightly damp.' },
      { question: 'Can I dry clean my kente piece?', answer: 'Yes, dry cleaning is safe for most of our pieces. We recommend pointing out any metallic threads to the dry cleaner so they can take appropriate care.' },
    ],
  },
];

function Chevron({ open }) {
  return (
    <svg
      className={`w-5 h-5 text-gold transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function AccordionItem({ question, answer, isOpen, onToggle }) {
  return (
    <div className="border-b border-white/[0.06] last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left text-sm font-medium text-white/80 hover:text-white transition-colors"
      >
        <span>{question}</span>
        <Chevron open={isOpen} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 text-sm text-white/55 font-light leading-relaxed">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FaqPage() {
  const [openItems, setOpenItems] = useState(new Set());

  function toggleItem(itemKey) {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemKey)) {
        next.delete(itemKey);
      } else {
        next.add(itemKey);
      }
      return next;
    });
  }

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-3xl mx-auto">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-4 block">
            Everything You Need to Know
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-12">
            Frequently Asked Questions
          </h1>
          <div className="space-y-10">
            {faqCategories.map((group) => (
              <div key={group.category}>
                <h2 className="text-[10px] tracking-[0.3em] uppercase text-gold mb-4 px-1">
                  {group.category}
                </h2>
                <div className="glass rounded-2xl border border-white/[0.06] divide-y divide-white/[0.06]">
                  {group.items.map((item, idx) => {
                    const itemKey = `${group.category}-${idx}`;
                    return (
                      <AccordionItem
                        key={itemKey}
                        question={item.question}
                        answer={item.answer}
                        isOpen={openItems.has(itemKey)}
                        onToggle={() => toggleItem(itemKey)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
