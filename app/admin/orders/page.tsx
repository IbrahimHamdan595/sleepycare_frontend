"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import type { OrderRead } from "@/lib/api/types";
import { formatPrice } from "@/lib/utils";
import { useAdminOrders, useUpdateOrder } from "@/lib/hooks/useQueries";
import { ORDER_STATUSES, STATUS_LABELS, orderNumber, statusLabel, statusStyle, type OrderStatus } from "@/lib/orders";

function matches(order: OrderRead, query: string) {
  if (!query) return true;
  const q = query.toLowerCase();
  return [
    orderNumber(order.id),
    order.id,
    order.customer?.name,
    order.customer?.email,
    order.shipping?.full_name,
    order.shipping?.phone,
  ].some((value) => value?.toLowerCase().includes(q));
}

function OrderDetails({ order, onClose }: { order: OrderRead; onClose: () => void }) {
  const updateOrder = useUpdateOrder();
  const [error, setError] = useState<string | null>(null);
  const cancelled = order.status === "cancelled";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const changeStatus = async (status: OrderStatus) => {
    if (status === order.status) return;
    if (
      status === "cancelled" &&
      !window.confirm(`Cancel order ${orderNumber(order.id)}? Its items go back into stock. This can't be undone.`)
    ) {
      return;
    }
    setError(null);
    try {
      await updateOrder.mutateAsync({ id: order.id, data: { status } });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The status could not be changed.");
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-details-title"
        className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      >
        <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full p-6 my-8">
          <div className="flex justify-between items-start gap-4 mb-6">
            <div>
              <h2 id="order-details-title" className="text-2xl font-bold text-gray-900">
                Order {orderNumber(order.id)}
              </h2>
              <p className="text-gray-700 mt-1">
                {new Date(order.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order details"
              className="p-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <section>
              <h3 className="font-semibold text-gray-900 mb-2">Customer</h3>
              <p className="text-gray-800">
                {order.customer?.name ?? "—"}
                <br />
                {order.customer?.email}
              </p>
              <h3 className="font-semibold text-gray-900 mt-4 mb-2">Deliver to</h3>
              {order.shipping ? (
                <p className="text-gray-800">
                  {order.shipping.full_name}
                  <br />
                  <a href={`tel:${order.shipping.phone.replace(/\s/g, "")}`} className="font-semibold text-primary-700 hover:underline">
                    {order.shipping.phone}
                  </a>
                  <br />
                  {order.shipping.address}
                  {order.shipping.notes && (
                    <>
                      <br />
                      {order.shipping.notes}
                    </>
                  )}
                  <br />
                  {order.shipping.city}, {order.shipping.governorate}
                </p>
              ) : (
                <p className="text-gray-700">No address saved (placed before addresses were recorded).</p>
              )}
              <h3 className="font-semibold text-gray-900 mt-4 mb-1">Payment</h3>
              <p className="text-gray-800">Cash on delivery: collect {formatPrice(order.total_amount)}</p>
            </section>

            <section>
              <h3 className="font-semibold text-gray-900 mb-2">Items</h3>
              <ul className="space-y-1 text-gray-800">
                {order.items.map((item, i) => (
                  <li key={`${item.product_id}-${i}`} className="flex justify-between gap-4">
                    <span>
                      {item.product_name ?? `Product ${item.product_id.slice(-6)}`} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.unit_price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 pt-3 border-t border-gray-200 space-y-1 text-sm">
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
            </section>
          </div>

          <section className="mt-6 pt-6 border-t border-gray-200">
            <label htmlFor="order-status" className="block font-semibold text-gray-900 mb-2">
              Status
            </label>
            {cancelled ? (
              <p className="text-gray-700">Cancelled orders can&apos;t be changed.</p>
            ) : (
              <select
                id="order-status"
                value={order.status}
                disabled={updateOrder.isPending}
                onChange={(e) => changeStatus(e.target.value as OrderStatus)}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            )}
            {error && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {error}
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

export default function AdminOrdersPage() {
  const { data: orders = [], isLoading, isError } = useAdminOrders();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const shown = [...orders]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .filter((order) => (statusFilter === "all" || order.status === statusFilter) && matches(order, searchQuery));
  const selected = orders.find((order) => order.id === selectedId) ?? null;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-700 mt-2">Newest first. Open an order to see where to deliver it.</p>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" aria-hidden="true" />
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            type="search"
            placeholder="Order number, name, email or phone"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg placeholder:text-gray-500 focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </div>
        <label htmlFor="status-filter" className="sr-only">
          Filter by status
        </label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
        >
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* relative: keeps the hidden "Details" label inside the scroll box, so the page itself never scrolls sideways */}
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-gray-50 border-b">
              <tr className="text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                <th scope="col" className="px-6 py-3">Order</th>
                <th scope="col" className="px-6 py-3">Customer</th>
                <th scope="col" className="px-6 py-3">To collect</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Date</th>
                <th scope="col" className="px-6 py-3 text-right">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-700">
                    Loading orders...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-red-700">
                    Orders could not be loaded. Check that you are signed in as an admin.
                  </td>
                </tr>
              ) : shown.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-700">
                    No orders match.
                  </td>
                </tr>
              ) : (
                shown.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{orderNumber(order.id)}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{order.shipping?.full_name ?? order.customer?.name}</div>
                      <div className="text-sm text-gray-700">{order.shipping?.phone ?? order.customer?.email}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{formatPrice(order.total_amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyle(order.status)}`}>
                        {statusLabel(order.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(order.created_at).toLocaleDateString("en-GB")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(order.id)}
                        className="px-3 py-1.5 text-sm font-semibold text-primary-700 rounded-lg hover:bg-primary-50"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && <OrderDetails order={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
