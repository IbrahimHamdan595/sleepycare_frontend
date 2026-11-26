import Link from 'next/link';
import { Phone } from 'lucide-react';

// The closing band on the home, about, FAQ, shipping and contact pages.
// Not on shopping, checkout, account or admin screens (see DESIGN.md).
export function CTASection() {
  return (
    <section className="bg-primary-900 py-14 md:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div className="max-w-xl">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Running low on wipes?</h2>
          <p className="text-lg text-primary-50">
            Order online and pay in cash when it reaches your door. We deliver all over Lebanon.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-lg font-semibold text-primary-800 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-900"
          >
            Shop now
          </Link>
          <a
            href="tel:+96178749190"
            className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-white px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-900"
          >
            <Phone className="w-5 h-5" aria-hidden="true" />
            Call +961 78 749 190
          </a>
        </div>
      </div>
    </section>
  );
}
