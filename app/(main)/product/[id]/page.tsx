"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Check, ImageOff, Minus, Plus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { useCategories, useProduct } from "@/lib/hooks/useQueries";

function StockLine({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="font-medium text-red-700">Out of stock</span>;
  if (stock < 10) return <span className="font-medium text-amber-800">Only {stock} left</span>;
  return <span className="font-medium text-green-800">In stock</span>;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const { data: product, isLoading } = useProduct(productId);
  const { data: categories = [] } = useCategories();
  const addItem = useCartStore((state) => state.addItem);
  const inCart = useCartStore((state) => state.items.find((item) => item.id === productId)?.quantity ?? 0);

  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);
  const [added, setAdded] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status">
        <div className="w-12 h-12 border-4 border-primary-700 border-t-transparent rounded-full animate-spin" aria-hidden="true" />
        <span className="sr-only">Loading the product</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">We couldn&apos;t find this product</h1>
          <p className="text-gray-700 mb-6">It may no longer be sold, or the link may be incomplete.</p>
          <Button type="button" onClick={() => router.push("/shop")}>
            Back to the shop
          </Button>
        </div>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.category);
  const available = Math.max(0, product.stock - inCart);
  const wanted = Math.min(quantity, Math.max(1, available));

  const handleAddToCart = () => {
    let count = 0;
    for (let i = 0; i < wanted; i++) {
      if (addItem(product)) count++;
    }
    setAdded(count);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/shop" className="inline-flex items-center text-gray-700 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-5 h-5 mr-2" aria-hidden="true" />
          Back to the shop
        </Link>

        <div className="bg-white rounded-2xl shadow-sm p-6 lg:p-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
              {product.image_url && !imageError ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                  onError={() => setImageError(true)}
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageOff className="w-20 h-20 text-gray-500" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">{product.name}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {category && (
                    <Link
                      href={`/shop?category=${category.id}`}
                      className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full hover:bg-primary-200"
                    >
                      {category.name}
                    </Link>
                  )}
                  <StockLine stock={product.stock} />
                </div>
              </div>

              <p className="text-4xl font-bold text-gray-900 border-y py-4">{formatPrice(product.price)}</p>

              {product.description && (
                <div>
                  <h2 className="font-semibold text-xl mb-2 text-gray-900">About this product</h2>
                  <p className="text-gray-800 leading-relaxed whitespace-pre-line">{product.description}</p>
                </div>
              )}

              {product.stock > 0 && (
                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-800 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border border-gray-300 rounded-full">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        aria-label="One less"
                        className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-gray-100"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <output id="quantity" className="w-10 text-center font-semibold" aria-live="polite">
                        {wanted}
                      </output>
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.min(available, quantity + 1))}
                        disabled={wanted >= available}
                        aria-label="One more"
                        className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-gray-100 disabled:opacity-40"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-gray-700">{formatPrice(product.price * wanted)}</span>
                  </div>
                  {inCart > 0 && (
                    <p className="text-sm text-gray-700 mt-2">
                      {inCart} already in your cart{available === 0 ? ", that's all we have." : "."}
                    </p>
                  )}
                </div>
              )}

              <Button
                size="lg"
                className="w-full flex items-center justify-center gap-2"
                onClick={handleAddToCart}
                disabled={available === 0}
              >
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                {product.stock <= 0 ? "Out of stock" : available === 0 ? "All in your cart" : "Add to cart"}
              </Button>

              <p role="status" className="min-h-[1.5rem] text-green-800 font-medium flex items-center gap-2">
                {added ? (
                  <>
                    <Check className="w-5 h-5" aria-hidden="true" />
                    {added} added to your cart.{" "}
                    <Link href="/checkout" className="underline underline-offset-4 text-primary-800">
                      Go to checkout
                    </Link>
                  </>
                ) : null}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
