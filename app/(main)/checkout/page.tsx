"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Banknote, CheckCircle2, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/store/cart";
import { useAuthStore } from "@/lib/store/auth";
import { formatPrice } from "@/lib/utils";
import { useCreateOrder } from "@/lib/hooks/useQueries";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useStoreSettings } from "@/lib/hooks/useSettings";
import { estimateTotals } from "@/lib/pricing";
import { orderNumber } from "@/lib/orders";
import {
  GOVERNORATES,
  toShippingInfo,
  validateShipping,
  type ShippingErrors,
  type ShippingForm,
} from "@/lib/checkout";
import type { OrderRead } from "@/lib/api/types";

const inputClass = (hasError: boolean) =>
  `w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none ${
    hasError ? "border-red-600" : "border-gray-300"
  }`;

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-800 mb-2">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-message`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-message`} className="mt-1 text-sm text-gray-600">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Shown after the order is placed; stays until the shopper moves on. */
function OrderPlaced({ order }: { order: OrderRead }) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-sm p-8">
        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8 text-green-700" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Thank you, your order is in</h1>
        <p className="mt-2 text-gray-700">
          Order <span className="font-semibold">{orderNumber(order.id)}</span>. We&apos;ve sent the details to your
          email.
        </p>

        <div className="mt-6 rounded-xl bg-primary-50 p-4">
          <p className="text-sm text-gray-700">Cash to pay on delivery</p>
          <p className="text-3xl font-bold text-gray-900">{formatPrice(order.total_amount)}</p>
          <p className="mt-1 text-sm text-gray-700">
            Items {formatPrice(order.subtotal)} · Delivery{" "}
            {order.delivery_fee ? formatPrice(order.delivery_fee) : "free"}
            {order.tax ? ` · Tax ${formatPrice(order.tax)}` : ""}
          </p>
        </div>

        {order.shipping && (
          <div className="mt-6 text-gray-700">
            <p className="font-semibold text-gray-900">Delivering to</p>
            <p>
              {order.shipping.full_name}, {order.shipping.phone}
              <br />
              {order.shipping.address}
              {order.shipping.notes ? `, ${order.shipping.notes}` : ""}
              <br />
              {order.shipping.city}, {order.shipping.governorate}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Button type="button" className="flex-1" onClick={() => router.push("/orders")}>
            View my orders
          </Button>
          <Button type="button" variant="outline" className="flex-1" onClick={() => router.push("/shop")}>
            Keep shopping
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, getTotalPrice } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const settings = useStoreSettings();
  const createOrder = useCreateOrder();
  // The cart and login come from the browser's storage: decide nothing until they're read.
  const hydrated = useHydrated();

  const [placedOrder, setPlacedOrder] = useState<OrderRead | null>(null);
  const [form, setForm] = useState<ShippingForm>({
    full_name: user?.name ?? "",
    phone: "",
    address: "",
    notes: "",
    city: "",
    governorate: "",
  });
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const estimate = estimateTotals(getTotalPrice(), settings);

  useEffect(() => {
    if (!hydrated || placedOrder) return;
    if (items.length === 0) {
      router.push("/shop");
    } else if (!isAuthenticated) {
      router.push("/auth/login?redirect=/checkout");
    }
  }, [hydrated, items.length, placedOrder, isAuthenticated, router]);

  if (placedOrder) return <OrderPlaced order={placedOrder} />;
  if (!hydrated || items.length === 0 || !isAuthenticated) return null;

  const update =
    (field: keyof ShippingForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm({ ...form, [field]: e.target.value });
      if (errors[field]) setErrors({ ...errors, [field]: undefined });
    };

  const fieldProps = (field: keyof ShippingForm) => ({
    id: `shipping-${field}`,
    name: field,
    value: form[field],
    onChange: update(field),
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": `shipping-${field}-message`,
    className: inputClass(Boolean(errors[field])),
  });

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateShipping(form);
    setErrors(found);
    const firstProblem = Object.keys(found)[0];
    if (firstProblem) {
      document.getElementById(`shipping-${firstProblem}`)?.focus();
      return;
    }

    setSubmitError(null);
    try {
      const order = await createOrder.mutateAsync({
        items: items.map((item) => ({ product_id: item.id, quantity: item.quantity })),
        shipping: toShippingInfo(form),
        payment_method: "cash_on_delivery",
      });
      clearCart();
      setPlacedOrder(order);
      window.scrollTo({ top: 0 });
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't place your order. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center text-gray-700 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" aria-hidden="true" />
            Back
          </button>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Checkout</h1>
        </div>

        <form onSubmit={placeOrder} noValidate className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-2xl shadow-sm p-6" aria-labelledby="delivery-heading">
              <h2 id="delivery-heading" className="text-xl font-bold text-gray-900 mb-1">
                Where should we deliver?
              </h2>
              <p className="text-sm text-gray-600 mb-6">We deliver across Lebanon.</p>

              <div className="space-y-4">
                <Field id="shipping-full_name" label="Full name" error={errors.full_name}>
                  <input {...fieldProps("full_name")} type="text" autoComplete="name" />
                </Field>
                <Field
                  id="shipping-phone"
                  label="Phone"
                  hint="We'll call this number if the courier needs directions. For example 70 123 456."
                  error={errors.phone}
                >
                  <input {...fieldProps("phone")} type="tel" inputMode="tel" autoComplete="tel" />
                </Field>
                <Field id="shipping-address" label="Street and building" error={errors.address}>
                  <input {...fieldProps("address")} type="text" autoComplete="street-address" />
                </Field>
                <Field
                  id="shipping-notes"
                  label="Floor, apartment and a nearby landmark (optional)"
                  hint="For example: 3rd floor, next to the pharmacy."
                  error={errors.notes}
                >
                  <input {...fieldProps("notes")} type="text" />
                </Field>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field id="shipping-city" label="City or town" error={errors.city}>
                    <input {...fieldProps("city")} type="text" autoComplete="address-level2" />
                  </Field>
                  <Field id="shipping-governorate" label="Governorate" error={errors.governorate}>
                    <select {...fieldProps("governorate")}>
                      <option value="">Choose your governorate</option>
                      {GOVERNORATES.map((governorate) => (
                        <option key={governorate} value={governorate}>
                          {governorate}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl shadow-sm p-6" aria-labelledby="payment-heading">
              <h2 id="payment-heading" className="text-xl font-bold text-gray-900 mb-4">
                Payment
              </h2>
              <div className="flex items-start gap-4 rounded-xl border-2 border-primary-600 bg-primary-50 p-4">
                <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                  <Banknote className="w-6 h-6 text-primary-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Cash on delivery</p>
                  <p className="text-sm text-gray-700">
                    Pay the courier in cash when your order arrives. Please have{" "}
                    <span className="font-semibold">{formatPrice(estimate.total)}</span> ready.
                  </p>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <section className="bg-white rounded-2xl shadow-sm p-6 lg:sticky lg:top-24" aria-labelledby="summary-heading">
              <h2 id="summary-heading" className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <ShoppingBag className="w-5 h-5 mr-2" aria-hidden="true" />
                Your order
              </h2>

              <ul className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {item.image_url && (
                        <Image src={item.image_url} alt="" fill sizes="64px" className="object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                      <p className="text-sm text-gray-600">Qty {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>

              <dl className="space-y-3 py-4 border-t border-gray-200 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-700">Items</dt>
                  <dd className="font-medium text-gray-900">{formatPrice(estimate.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-700">Delivery</dt>
                  <dd className="font-medium text-gray-900">
                    {estimate.delivery_fee === 0 ? "Free" : formatPrice(estimate.delivery_fee)}
                  </dd>
                </div>
                {estimate.delivery_fee > 0 && (
                  <p className="text-gray-600">
                    Free delivery on orders of {formatPrice(settings.free_delivery_threshold)} or more.
                  </p>
                )}
                {estimate.tax > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-gray-700">Tax ({settings.tax_rate_percent}%)</dt>
                    <dd className="font-medium text-gray-900">{formatPrice(estimate.tax)}</dd>
                  </div>
                )}
              </dl>

              <div className="flex justify-between items-center py-4 border-t-2 border-gray-200">
                <span className="text-lg font-bold text-gray-900">Cash to pay</span>
                <span className="text-2xl font-bold text-gray-900">{formatPrice(estimate.total)}</span>
              </div>

              {submitError && (
                <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                  {submitError}
                </p>
              )}

              <Button type="submit" disabled={createOrder.isPending} className="w-full" size="lg">
                {createOrder.isPending ? "Placing your order..." : "Place order"}
              </Button>
            </section>
          </div>
        </form>
      </div>
    </div>
  );
}
