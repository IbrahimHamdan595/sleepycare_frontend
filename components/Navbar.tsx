"use client";

import Link from "next/link";
import {
  ShoppingCart,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Package,
  Settings,
} from "lucide-react";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store/cart";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCategories } from "@/lib/hooks/useQueries";
import { Button } from "./ui/Button";
import { CartDrawer } from "./CartDrawer";

export function Navbar() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const { data: categories = [] } = useCategories();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);
  // Subscribe to the items themselves, so the badge updates the moment something is added.
  const hydrated = useHydrated();
  const storedItems = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const auth = useAuth();
  // The cart and the login live in the browser; show them only after the first
  // render, so it matches the HTML the server sent.
  const totalItems = hydrated ? storedItems : 0;
  const user = hydrated ? auth.user : null;
  const isAuthenticated = hydrated && auth.isAuthenticated;
  const logout = auth.logout;

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
      if (
        categoriesRef.current &&
        !categoriesRef.current.contains(event.target as Node)
      ) {
        setCategoriesOpen(false);
      }
    };

    if (userMenuOpen || categoriesOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen, categoriesOpen]);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    router.push("/");
  };

  return (
    <>
      <nav className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold text-primary-600">
                Sleepycare
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link
                href="/shop"
                className="text-gray-700 hover:text-primary-600 transition-colors"
              >
                Shop
              </Link>
              <Link
                href="/about"
                className="text-gray-700 hover:text-primary-600 transition-colors"
              >
                About
              </Link>

              {/* Categories Dropdown */}
              <div className="relative" ref={categoriesRef}>
                <button
                  onClick={() => setCategoriesOpen(!categoriesOpen)}
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition-colors"
                >
                  <span>Categories</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {categoriesOpen && (
                  <div className="absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-lg py-2 z-50">
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/shop?category=${category.id}`}
                          onClick={() => setCategoriesOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                          prefetch={false}
                        >
                          {category.name}
                        </Link>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-sm text-gray-500">
                        No categories available
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                href="/faq"
                className="text-gray-700 hover:text-primary-600 transition-colors"
              >
                FAQ
              </Link>
              <Link
                href="/contact"
                className="text-gray-700 hover:text-primary-600 transition-colors"
              >
                Contact Us
              </Link>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={totalItems > 0 ? `Open cart, ${totalItems} items` : "Open cart"}
                className="relative w-10 h-10 flex items-center justify-center text-gray-700 hover:text-primary-700 transition-colors"
              >
                <ShoppingCart className="w-6 h-6" aria-hidden="true" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-primary-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" aria-hidden="true">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* User Menu - Desktop */}
              <div className="hidden md:block relative" ref={userMenuRef}>
                {isAuthenticated && user ? (
                  user.role === "admin" ? (
                    <div className="flex items-center space-x-2">
                      <Link href="/admin">
                        <Button size="sm" variant="secondary">
                          Admin
                        </Button>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-1 text-gray-700 hover:text-primary-600"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm">Logout</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                        className="flex items-center space-x-2 text-gray-700 hover:text-primary-600"
                      >
                        <User className="w-5 h-5" />
                        <span className="text-sm">{user.name}</span>
                      </button>

                      {userMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                          <div className="px-4 py-2 border-b">
                            <p className="text-sm font-medium text-gray-900">
                              {user.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                          <Link
                            href="/profile"
                            onClick={() => setUserMenuOpen(false)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <User className="w-4 h-4" />
                            <span>My Profile</span>
                          </Link>
                          <Link
                            href="/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Package className="w-4 h-4" />
                            <span>My Orders</span>
                          </Link>
                          <Link
                            href="/profile"
                            onClick={() => setUserMenuOpen(false)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                          >
                            <Settings className="w-4 h-4" />
                            <span>Settings</span>
                          </Link>
                          <div className="border-t mt-1 pt-1">
                            <button
                              onClick={handleLogout}
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center space-x-2"
                            >
                              <LogOut className="w-4 h-4" />
                              <span>Logout</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )
                ) : (
                  <Link href="/auth/login">
                    <Button size="sm">Login</Button>
                  </Link>
                )}
              </div>

              {/* Mobile menu button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                className="md:hidden w-10 h-10 flex items-center justify-center text-gray-700"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-3 border-t">
              <Link
                href="/shop"
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Shop
              </Link>

              {/* Mobile Categories */}
              <div className="space-y-2">
                <p className="py-2 text-sm font-semibold text-gray-900">
                  Categories
                </p>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/shop?category=${category.id}`}
                    className="block py-2 pl-4 text-gray-600 hover:text-primary-600"
                    onClick={() => setMobileMenuOpen(false)}
                    prefetch={false}
                  >
                    {category.icon && (
                      <span className="mr-2">{category.icon}</span>
                    )}
                    {category.name}
                  </Link>
                ))}
              </div>

              <Link
                href="/contact"
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact Us
              </Link>
              <Link
                href="/about"
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                href="/faq"
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                FAQ
              </Link>

              {/* Mobile User Menu */}
              {isAuthenticated && user ? (
                user.role === "admin" ? (
                  <div className="space-y-2">
                    <Link
                      href="/admin"
                      className="block py-2 text-primary-600 font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left py-2 text-red-600 font-medium"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="border-t pt-3 mt-3 space-y-2">
                    <div className="py-2">
                      <p className="text-sm font-medium text-gray-900">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-700">{user.email}</p>
                    </div>
                    <Link
                      href="/orders"
                      className="block py-2 text-gray-800 font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      My orders
                    </Link>
                    <Link
                      href="/profile"
                      className="block py-2 text-gray-800 font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      My account
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left py-2 text-red-600 font-medium"
                    >
                      Logout
                    </button>
                  </div>
                )
              ) : (
                <Link
                  href="/auth/login"
                  className="block py-2 text-primary-600 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login / Register
                </Link>
              )}
            </div>
          )}
        </div>
      </nav>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
