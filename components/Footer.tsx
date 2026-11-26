import Link from "next/link";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { FooterShopLinks } from "./FooterShopLinks";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <p className="text-xl font-bold text-white mb-4">Sleepycare</p>
            <p className="text-sm">
              Wipes for everyday life, delivered all over Lebanon. Pay in cash
              when your order arrives.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Shop</h3>
            <FooterShopLinks />
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-white font-semibold mb-4">Help</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/contact"
                  className="hover:text-primary-300 transition-colors"
                >
                  Contact us
                </a>
              </li>
              <li>
                <a
                  href="/shipping"
                  className="hover:text-primary-300 transition-colors"
                >
                  Delivery
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  className="hover:text-primary-300 transition-colors"
                >
                  Questions & answers
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Talk to us</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <a href="tel:+96178749190" className="hover:text-primary-300 transition-colors">
                  +961 78 749 190
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <a href="mailto:sleepycare.lb@gmail.com" className="hover:text-primary-300 transition-colors break-all">
                  sleepycare.lb@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Instagram className="w-4 h-4 shrink-0" aria-hidden="true" />
                <a
                  href="https://www.instagram.com/sleepycare.lb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-300 transition-colors"
                >
                  @sleepycare.lb
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tariq el Jdideh, Beirut</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          <p>© {new Date().getFullYear()} Sleepycare</p>
        </div>
      </div>
    </footer>
  );
}
