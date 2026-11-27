import Link from 'next/link';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { CTASection } from '@/components/CTASection';
import { buttonStyles } from '@/components/ui/Button';

// Only facts the shop has confirmed. Owner to supply: the shop's story,
// how long it has been open, and anything true about the products themselves.
const STEPS = [
  {
    title: 'Choose your wipes',
    body: 'Add what you need to your cart. You see the delivery fee and the total before you order.',
  },
  {
    title: 'Tell us where to deliver',
    body: 'Your name, phone number and address, with a landmark or floor if it helps the driver find you.',
  },
  {
    title: 'Pay when it arrives',
    body: 'We contact you before delivery. You pay in cash at the door, so there is nothing to pay online.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-4xl lg:text-5xl font-pacifico text-gray-900 mb-6">About Sleepycare</h1>
        <p className="text-xl text-gray-700 leading-relaxed">
          Sleepycare is a small wipes shop in Tariq el Jdideh, Beirut. We sell wipes for everyday life and bring
          them to your door, anywhere in Lebanon.
        </p>

        <section aria-labelledby="how-it-works" className="mt-14">
          <h2 id="how-it-works" className="text-2xl font-bold text-gray-900 mb-6">
            How ordering works
          </h2>
          <ol className="space-y-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4 bg-white rounded-2xl shadow-sm p-6">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-900"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-gray-900">{step.title}</h3>
                  <p className="text-gray-700 mt-1">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/shipping" className="inline-block mt-6 font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-4">
            Where we deliver
          </Link>
        </section>

        <section aria-labelledby="talk-to-us" className="mt-14">
          <h2 id="talk-to-us" className="text-2xl font-bold text-gray-900 mb-6">
            Talk to us
          </h2>
          <ul className="bg-white rounded-2xl shadow-sm p-6 space-y-4 text-gray-800">
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-primary-700 shrink-0" aria-hidden="true" />
              <a href="tel:+96178749190" className="hover:text-primary-700 underline-offset-4 hover:underline">
                +961 78 749 190
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary-700 shrink-0" aria-hidden="true" />
              <a href="mailto:sleepycare.lb@gmail.com" className="hover:text-primary-700 underline-offset-4 hover:underline break-all">
                sleepycare.lb@gmail.com
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Instagram className="w-5 h-5 text-primary-700 shrink-0" aria-hidden="true" />
              <a
                href="https://www.instagram.com/sleepycare.lb"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary-700 underline-offset-4 hover:underline"
              >
                @sleepycare.lb
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary-700 shrink-0" aria-hidden="true" />
              <span>Tariq el Jdideh, Beirut, Lebanon</span>
            </li>
          </ul>
          <Link href="/contact" className={buttonStyles({ variant: 'outline', className: 'mt-6' })}>
            Send us a message
          </Link>
        </section>
      </div>

      <CTASection />
    </div>
  );
}
