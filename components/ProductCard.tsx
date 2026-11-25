"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingCart, ImageOff } from "lucide-react";
import { Product } from "@/lib/store/cart";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import { Button } from "./ui/Button";

interface ProductCardProps {
  product: Product;
}

/** "Out of stock" / "Only N left" / nothing. */
export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <span className="bg-gray-800 text-white text-xs font-medium px-2 py-1 rounded">Out of stock</span>;
  }
  if (stock < 10) {
    return <span className="bg-amber-100 text-amber-900 text-xs font-medium px-2 py-1 rounded">Only {stock} left</span>;
  }
  return null;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const inCart = useCartStore((state) => state.items.find((item) => item.id === product.id)?.quantity ?? 0);
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const canAdd = inCart < product.stock;

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const hasValidImage = product.image_url && !imageError;

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden group flex flex-col h-[420px]">
      <Link href={`/product/${product.id}`}>
        <div className="relative h-56 bg-gray-100 overflow-hidden flex-shrink-0">
          {hasValidImage ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <ImageOff className="w-12 h-12 text-gray-500" aria-hidden="true" />
            </div>
          )}
          <div className="absolute top-2 right-2">
            <StockBadge stock={product.stock} />
          </div>
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-grow">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-gray-900 mb-2 hover:text-primary-700 transition-colors line-clamp-2 h-12">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-gray-700 mb-3 line-clamp-2 h-10 flex-grow">{product.description}</p>

        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-bold text-gray-900">{formatPrice(product.price)}</span>

          <Button
            size="sm"
            onClick={() => setJustAdded(addItem(product))}
            disabled={!canAdd && !justAdded}
            aria-label={canAdd ? `Add ${product.name} to cart` : `${product.name}: no more in stock`}
            className="flex items-center gap-1"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>{product.stock <= 0 ? "Sold out" : "Add"}</span>
              </>
            )}
          </Button>
        </div>
        <span className="sr-only" role="status">
          {justAdded ? `${product.name} added to your cart` : ""}
        </span>
      </div>
    </div>
  );
}
