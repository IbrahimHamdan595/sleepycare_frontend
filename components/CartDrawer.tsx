"use client";

import { useEffect } from "react";
import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { useStoreSettings } from "@/lib/hooks/useSettings";
import { estimateTotals } from "@/lib/pricing";
import { Button } from "./ui/Button";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const router = useRouter();
  const { items, updateQuantity, removeItem, getTotalPrice, clearCart } = useCartStore();
  const settings = useStoreSettings();
  const estimate = estimateTotals(getTotalPrice(), settings);
  const toFreeDelivery = settings.free_delivery_threshold - estimate.subtotal;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const go = (path: string) => {
    onClose();
    router.push(path);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col"
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 id="cart-title" className="text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            Your cart
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:bg-gray-100"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-14 h-14 mx-auto text-gray-400 mb-4" aria-hidden="true" />
              <p className="text-gray-700 mb-4">Your cart is empty.</p>
              <Button type="button" onClick={() => go("/shop")}>
                Browse the shop
              </Button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const atStock = item.quantity >= item.stock;
                return (
                  <li key={item.id} className="flex gap-4 bg-gray-50 p-3 rounded-xl">
                    <div className="relative w-20 h-20 flex-shrink-0 bg-white rounded-lg overflow-hidden">
                      {item.image_url && (
                        <Image src={item.image_url} alt="" fill sizes="80px" className="object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
                      <p className="text-sm text-gray-800 font-semibold mt-1">{formatPrice(item.price)}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label={`One less ${item.name}`}
                            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-white"
                          >
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center font-medium" aria-label={`Quantity ${item.quantity}`}>
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={atStock}
                            aria-label={`One more ${item.name}`}
                            className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-sm text-red-700 hover:underline underline-offset-4 px-2 py-2"
                        >
                          Remove
                        </button>
                      </div>
                      {atStock && <p className="text-xs text-gray-700 mt-1">That&apos;s all we have in stock.</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t p-4 space-y-3">
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-700">Items</dt>
                <dd>{formatPrice(estimate.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-700">Delivery</dt>
                <dd>{estimate.delivery_fee ? formatPrice(estimate.delivery_fee) : "Free"}</dd>
              </div>
              {estimate.tax > 0 && (
                <div className="flex justify-between">
                  <dt className="text-gray-700">Tax</dt>
                  <dd>{formatPrice(estimate.tax)}</dd>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-1">
                <dt>Total</dt>
                <dd>{formatPrice(estimate.total)}</dd>
              </div>
            </dl>
            {toFreeDelivery > 0 && (
              <p className="text-sm text-gray-700">
                Add {formatPrice(toFreeDelivery)} more for free delivery.
              </p>
            )}
            <Button type="button" className="w-full" size="lg" onClick={() => go("/checkout")}>
              Checkout
            </Button>
            <button
              type="button"
              onClick={() => window.confirm("Remove everything from your cart?") && clearCart()}
              className="w-full text-center text-sm text-gray-700 hover:text-gray-900 py-2"
            >
              Empty cart
            </button>
          </div>
        )}
      </div>
    </>
  );
}
