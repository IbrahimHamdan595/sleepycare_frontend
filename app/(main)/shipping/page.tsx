import Link from "next/link";
import { Package, MapPin } from "lucide-react";
import { CTASection } from "@/components/CTASection";

export default function ShippingPage() {
  return (
    <div className="bg-gray-50">
      <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-pacifico text-gray-900 mb-4">
            Shipping & Delivery
          </h1>
          <p className="text-xl text-gray-700">Delivered to your door, all over Lebanon</p>
        </div>

        {/* Shipping Options */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <MapPin className="w-6 h-6 mr-3 text-primary-700" />
            Delivery Coverage
          </h2>

          <div className="space-y-6">
            {/* Beirut & Mount Lebanon */}
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Greater Beirut Area
              </h3>
              <p className="text-gray-700">
                Beirut, Mount Lebanon (Baabda, Metn, Kesrwan, Chouf, Aley,
                Jbeil)
              </p>
            </div>

            {/* North Lebanon */}
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                North Lebanon
              </h3>
              <p className="text-gray-700">
                Tripoli, Zgharta, Batroun, Bsharri, Koura, Minieh-Danniyeh
              </p>
            </div>

            {/* South Lebanon */}
            <div className="border-b border-gray-200 pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                South Lebanon
              </h3>
              <p className="text-gray-700">
                Sidon, Tyre, Nabatieh, Jezzine, Marjeyoun, Bint Jbeil
              </p>
            </div>

            {/* Bekaa Valley */}
            <div className="pb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Bekaa Valley
              </h3>
              <p className="text-gray-700">
                Zahle, Baalbek, West Bekaa, Rachaya
              </p>
            </div>
          </div>
        </div>

        {/* Order Processing */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Package className="w-6 h-6 mr-3 text-primary-700" />
            Order Processing
          </h2>

          <div className="space-y-4 text-gray-700">
            <p>
              <strong className="text-gray-900">Preparing your order:</strong>{" "}
              We prepare orders within one working day and email you a
              confirmation as soon as you order.
            </p>

            <p>
              <strong className="text-gray-900">Weekends & Holidays:</strong> We
              deliver 6 days a week (Monday - Saturday). Orders placed on
              Sundays or public holidays will be processed on the next business
              day.
            </p>

            <p>
              <strong className="text-gray-900">Payment:</strong> Cash on
              delivery. You pay the full amount in cash when your order
              arrives; there is nothing to pay online.
            </p>

            <p>
              <strong className="text-gray-900">Before delivery:</strong> We
              contact you by email or phone to check you are available and to
              confirm the address.
            </p>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-8 text-center">
          <p className="text-gray-700">
            The delivery fee and the amount for free delivery are shown in
            your cart before you order. Questions?{" "}
            <Link href="/faq" className="text-primary-700 hover:text-primary-800 font-semibold underline underline-offset-4">
              See the answers
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="text-primary-700 hover:text-primary-800 font-semibold underline underline-offset-4">
              contact us
            </Link>
            .
          </p>
        </div>
      </div>

      <CTASection />
    </div>
  );
}
