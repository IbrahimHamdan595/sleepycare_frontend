"use client";

import { useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { useOrders, useProducts } from "@/lib/hooks/useQueries";
import { useRequireSignIn } from "@/lib/hooks/useRequireSignIn";
import { formatPrice } from "@/lib/utils";
import type { OrderRead } from "@/lib/api/types";
import { STATUS_LABELS, TRACKER_STEPS, orderNumber, statusLabel, statusStep, statusStyle } from "@/lib/orders";

function Tracker({ status }: { status: string }) {
  const step = statusStep(status);
  if (step < 0) {
    return <p className="text-sm text-gray-700">This order was cancelled.</p>;
  }
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Delivery progress">
      {TRACKER_STEPS.map((s, i) => (
        <li key={s} className="text-center">
          <span
            className={`block h-1.5 rounded-full ${i <= step ? "bg-primary-700" : "bg-gray-200"}`}
            aria-hidden="true"
          />
          <span className={`mt-1 block text-xs ${i <= step ? "text-gray-900 font-medium" : "text-gray-600"}`}>
            {STATUS_LABELS[s]}
            {i === step && <span className="sr-only"> (current)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function OrderCard({ order, nameOf }: { order: OrderRead; nameOf: (id: string, saved: string | null) => string }) {
  const [open, setOpen] = useState(false);
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const detailsId = `order-${order.id}-details`;

  return (
    <li className="bg-white rounded-2xl shadow-sm p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Order {orderNumber(order.id)}</h2>
          <p className="text-sm text-gray-700">
            {new Date(order.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            {" · "}
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusStyle(order.status)}`}>
          {statusLabel(order.status)}
        </span>
      </div>

      <div className="mt-4">
        <Tracker status={order.status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-gray-900">
          <span className="text-sm text-gray-700">
            {order.status === "delivered" ? "Paid on delivery" : "Cash to pay on delivery"}:
          </span>{" "}
          <span className="font-bold">{formatPrice(order.total_amount)}</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="text-sm font-semibold text-primary-700 hover:text-primary-800 underline-offset-4 hover:underline"
        >
          {open ? "Hide details" : "Show details"}
        </button>
      </div>

      {open && (
        <div id={detailsId} className="mt-4 border-t border-gray-200 pt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Items</h3>
            <ul className="space-y-1 text-sm text-gray-800">
              {order.items.map((item, i) => (
                <li key={`${item.product_id}-${i}`} className="flex justify-between gap-4">
                  <span>
                    {nameOf(item.product_id, item.product_name)} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.unit_price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 text-sm border-t border-gray-100 pt-3">
              <div className="flex justify-between">
                <dt className="text-gray-700">Items</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-700">Delivery</dt>
                <dd>{order.delivery_fee ? formatPrice(order.delivery_fee) : "Free"}</dd>
              </div>
              {order.tax > 0 && (
                <div className="flex justify-between">
                  <dt className="text-gray-700">Tax</dt>
                  <dd>{formatPrice(order.tax)}</dd>
                </div>
              )}
              <div className="flex justify-between font-semibold text-gray-900">
                <dt>Total</dt>
                <dd>{formatPrice(order.total_amount)}</dd>
              </div>
            </dl>
          </div>
          <div className="text-sm text-gray-800">
            <h3 className="font-semibold text-gray-900 mb-2">Delivery</h3>
            {order.shipping ? (
              <p>
                {order.shipping.full_name}
                <br />
                {order.shipping.address}
                {order.shipping.notes ? `, ${order.shipping.notes}` : ""}
                <br />
                {order.shipping.city}, {order.shipping.governorate}
                <br />
                {order.shipping.phone}
              </p>
            ) : (
              <p>—</p>
            )}
            <h3 className="font-semibold text-gray-900 mt-4 mb-1">Payment</h3>
            <p>Cash on delivery</p>
          </div>
        </div>
      )}
    </li>
  );
}

export default function OrdersPage() {
  const signedIn = useRequireSignIn("/orders");
  const { data: orders = [], isLoading, isError, refetch } = useOrders();
  const { data: products = [] } = useProducts();

  // Older orders didn't save product names; fall back to the current catalogue.
  const nameOf = (id: string, saved: string | null) =>
    saved ?? products.find((p) => p.id === id)?.name ?? "A product no longer sold";

  const newestFirst = [...orders].sort((a, b) => b.created_at.localeCompare(a.created_at));

  if (!signedIn) {
    return (
      <div className="flex justify-center items-center min-h-[400px]" role="status">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-700" aria-hidden="true" />
        <span className="sr-only">Loading your orders</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My orders</h1>

      {isLoading ? (
        <div className="flex justify-center items-center min-h-[300px]" role="status">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-700" aria-hidden="true" />
          <span className="sr-only">Loading your orders</span>
        </div>
      ) : isError ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          <p className="text-gray-800 mb-4">We couldn&apos;t load your orders right now.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-semibold text-primary-700 hover:underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : newestFirst.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <Package className="w-12 h-12 text-gray-500 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
          <p className="text-gray-700 mb-6">When you place an order, you can follow it here.</p>
          <Link
            href="/shop"
            className="inline-block bg-primary-700 text-white px-6 py-3 rounded-full hover:bg-primary-800 transition-colors"
          >
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {newestFirst.map((order) => (
            <OrderCard key={order.id} order={order} nameOf={nameOf} />
          ))}
        </ul>
      )}
    </div>
  );
}
