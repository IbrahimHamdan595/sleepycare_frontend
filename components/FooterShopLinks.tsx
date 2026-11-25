"use client";

import Link from "next/link";
import { useCategories } from "@/lib/hooks/useQueries";

/** The footer's shop links, built from the real categories so every link opens a list. */
export function FooterShopLinks() {
  const { data: categories = [] } = useCategories();
  const linkClass = "hover:text-primary-300 transition-colors";

  return (
    <ul className="space-y-2 text-sm">
      <li>
        <Link href="/shop" className={linkClass}>
          All products
        </Link>
      </li>
      {categories.map((category) => (
        <li key={category.id}>
          <Link href={`/shop?category=${category.id}`} className={linkClass}>
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
