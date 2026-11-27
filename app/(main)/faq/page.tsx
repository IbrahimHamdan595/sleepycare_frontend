'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CTASection } from '@/components/CTASection';
import { useStoreSettings } from '@/lib/hooks/useSettings';
import { formatPrice } from '@/lib/utils';
import type { StoreSettings } from '@/lib/pricing';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

// Only answers the shop can stand behind. Owner to supply before adding:
// a returns policy, delivery times per area, and any product facts.
function buildFaqs({ delivery_fee, free_delivery_threshold, tax_rate_percent }: StoreSettings): FAQItem[] {
  const deliveryCost =
    delivery_fee === 0
      ? 'Delivery is free.'
      : free_delivery_threshold > 0
        ? `Delivery is ${formatPrice(delivery_fee)}, and free when your items come to ${formatPrice(free_delivery_threshold)} or more.`
        : `Delivery is ${formatPrice(delivery_fee)}.`;
  const tax = tax_rate_percent > 0 ? ` A tax of ${tax_rate_percent}% is added to the items.` : '';

  return [
    {
      category: 'Ordering & payment',
      question: 'How do I pay?',
      answer: 'In cash, when your order arrives. There is nothing to pay online.',
    },
    {
      category: 'Ordering & payment',
      question: 'Is there a minimum order?',
      answer: 'No. You can order a single pack.',
    },
    {
      category: 'Ordering & payment',
      question: 'I need to cancel my order. What do I do?',
      answer: 'Call or message us on +961 78 749 190 as soon as you can, with your order number.',
    },
    {
      category: 'Delivery',
      question: 'Where do you deliver?',
      answer:
        'All over Lebanon: Beirut, Mount Lebanon, North Lebanon, Akkar, South Lebanon, Nabatieh, the Beqaa and Baalbek-Hermel.',
    },
    {
      category: 'Delivery',
      question: 'How much is delivery?',
      answer: `${deliveryCost}${tax} Your cart shows the delivery fee and the total before you order.`,
    },
    {
      category: 'Delivery',
      question: 'When will my order arrive?',
      answer: 'We prepare orders within one working day and deliver Monday to Saturday. We contact you before delivery.',
    },
    {
      category: 'Delivery',
      question: 'How can I follow my order?',
      answer: 'Open My orders. Each order shows where it is: received, being prepared, on its way or delivered.',
    },
    {
      category: 'Your account',
      question: 'Do I need an account to order?',
      answer: 'Yes, a free one. It keeps your orders in one place so you can follow them.',
    },
    {
      category: 'Your account',
      question: 'I forgot my password. What now?',
      answer: 'Choose "Forgot password" on the sign-in page and we will email you a link to set a new one.',
    },
  ];
}

export default function FAQPage() {
  const settings = useStoreSettings();
  const faqs = buildFaqs(settings);
  const categories = Array.from(new Set(faqs.map((faq) => faq.category)));
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredFaqs = selectedCategory === 'All' ? faqs : faqs.filter((faq) => faq.category === selectedCategory);

  const pill = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 ${
      active ? 'bg-primary-700 text-white' : 'bg-white text-gray-800 hover:bg-gray-100'
    }`;

  return (
    <div className="bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-pacifico text-gray-900 mb-4">Questions & answers</h1>
          <p className="text-lg text-gray-700">How ordering, paying and delivery work.</p>
        </div>

        <div className="mb-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Show questions about">
          {['All', ...categories].map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={pill(selectedCategory === category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((faq, i) => {
            const open = openQuestion === faq.question;
            const answerId = `faq-answer-${i}`;
            return (
              <div key={faq.question} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <h2>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={answerId}
                    onClick={() => setOpenQuestion(open ? null : faq.question)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-700"
                  >
                    <span className="text-lg font-semibold text-gray-900">{faq.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-primary-700 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h2>
                {open && (
                  <div id={answerId} className="px-6 pb-5">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-white rounded-2xl shadow-sm p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Still have a question?</h2>
          <p className="text-gray-700 mb-6">Call, message or email us.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="tel:+96178749190"
              className="inline-flex items-center justify-center px-6 py-3 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition-colors font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
            >
              Call +961 78 749 190
            </a>
            <a
              href="mailto:sleepycare.lb@gmail.com"
              className="inline-flex items-center justify-center px-6 py-3 bg-white border-2 border-primary-700 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
            >
              Email sleepycare.lb@gmail.com
            </a>
          </div>
        </div>
      </div>

      <CTASection />
    </div>
  );
}
