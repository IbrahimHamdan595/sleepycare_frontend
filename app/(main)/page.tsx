"use client";

import Link from "next/link";
import Image from "next/image";
import { buttonStyles } from "@/components/ui/Button";
import { CTASection } from "@/components/CTASection";
import { useStoreSettings } from "@/lib/hooks/useSettings";
import { formatPrice } from "@/lib/utils";
import { ProductCard } from "@/components/ProductCard";
import dynamic from "next/dynamic";
import {
  useBestSellers,
  useCategories,
  usePartners,
} from "@/lib/hooks/useQueries";

// The embed gives itself a random id, so the server and the browser would
// disagree (a hydration error). It only works in the browser anyway.
const InstagramEmbed = dynamic(
  () => import("react-social-media-embed").then((m) => m.InstagramEmbed),
  { ssr: false }
);
import {
  AnimatedHero,
  AnimatedSection,
  AnimatedProductGrid,
  AnimatedCategoryGrid,
  AnimatedSocialGrid,
} from "@/components/AnimatedComponents";
import { PartnersCarousel } from "@/components/PartnersCarousel";
import image from "@/public/image1.jpg";

export default function HomePage() {
  // Fetch data with TanStack Query
  const { data: bestSellers = [] } = useBestSellers();
  const { data: categories = [] } = useCategories();
  const { data: partners } = usePartners();
  const { free_delivery_threshold } = useStoreSettings();

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-50 via-cyan-50 to-blue-50 overflow-hidden min-h-[100vh] flex items-center justify-center w-full">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src={image}
            alt=""
            fill
            className="object-cover opacity-50"
            priority
          />
        </div>
        {/* Curved Bottom Edge */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gray-50 z-0">
          <svg
            className="absolute top-0 w-full h-24"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,0 C480,100 960,100 1440,0 L1440,100 L0,100 Z"
              className="fill-gray-50"
            />
          </svg>
        </div>
        <AnimatedHero>
          <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            {/* On phones the badges sit in the space above and below the headline, never on it. */}
            <div className="relative flex items-center justify-center py-20 sm:py-0">
              {/* Decorative Badges - positioned around text */}
              <div className="absolute top-0 left-0 sm:-top-8 sm:-left-20 md:-top-12 md:-left-32 z-20 animate-float motion-reduce:animate-none">
                <div className="bg-purple-200 rounded-full p-3 md:p-4 border-4 border-purple-400 shadow-lg rotate-12">
                  <div className="text-center">
                    <p className="text-purple-900 font-bold text-xs md:text-sm">
                      CASH ON
                    </p>
                    <p className="text-purple-800 text-xs md:text-sm">
                      DELIVERY
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="absolute top-0 right-0 sm:-top-8 sm:-right-20 md:-top-12 md:-right-32 z-20 animate-float motion-reduce:animate-none"
                style={{ animationDelay: "0.2s" }}
              >
                <div className="bg-primary-200 rounded-full p-3 md:p-4 border-4 border-primary-400 shadow-lg -rotate-12">
                  <div className="text-center">
                    <p className="text-primary-900 font-bold text-xs md:text-sm">
                      ALL OF
                    </p>
                    <p className="text-primary-900 text-xs md:text-sm">
                      LEBANON
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="absolute bottom-0 left-0 sm:-bottom-8 sm:-left-16 md:-bottom-12 md:-left-28 z-20 animate-float motion-reduce:animate-none"
                style={{ animationDelay: "0.4s" }}
              >
                <div className="bg-pink-200 rounded-3xl px-4 py-2 md:px-6 md:py-3 border-4 border-pink-400 shadow-lg -rotate-6">
                  <p className="text-pink-800 font-pacifico text-xs md:text-base">
                    {free_delivery_threshold > 0 ? (
                      <>
                        Free delivery
                        <br />
                        from {formatPrice(free_delivery_threshold)}
                      </>
                    ) : (
                      <>
                        Free
                        <br />
                        delivery
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div
                className="absolute bottom-0 right-0 sm:-bottom-8 sm:-right-16 md:-bottom-12 md:-right-28 z-20 animate-float motion-reduce:animate-none"
                style={{ animationDelay: "0.6s" }}
              >
                <div className="bg-cyan-200 rounded-3xl px-4 py-2 md:px-6 md:py-3 border-4 border-cyan-400 shadow-lg rotate-6">
                  <p className="text-cyan-900 font-pacifico text-xs md:text-base">
                    From Beirut,
                    <br />
                    with care
                  </p>
                </div>
              </div>

              {/* Main Hero Text */}
              <div className="text-center">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-pacifico text-gray-900 leading-tight mb-4">
                  wipe smarter,
                  <br />
                  <span className="text-primary-600">not harder.</span>
                </h1>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
              <Link href="/shop" className={buttonStyles({ size: "lg", className: "px-10 py-5" })}>
                Shop now
              </Link>
              <Link
                href="/about"
                className={buttonStyles({ size: "lg", variant: "outline", className: "bg-white/80 px-10 py-5" })}
              >
                How it works
              </Link>
            </div>
          </div>
        </AnimatedHero>
      </section>

      {/* Product Showcase - Carousel Style */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16 w-full">
            <h2 className="text-4xl lg:text-5xl font-pacifico text-gray-900 mb-4">
              our favourites,
              <br />
              <span className="text-primary-700">right to your door.</span>
            </h2>
            <p className="text-lg text-gray-700">Order today and pay in cash when it arrives.</p>
          </AnimatedSection>

          <AnimatedProductGrid products={bestSellers} />

          <AnimatedSection className="text-center mt-12" delay={0.2}>
            <Link href="/shop" className={buttonStyles({ size: "lg", variant: "outline" })}>
              See all products
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* Available At - Retailer Logos */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection>
            <h2 className="text-3xl lg:text-4xl font-pacifico text-center text-gray-900 mb-12">
              find us at
            </h2>
          </AnimatedSection>
          <PartnersCarousel partners={partners || []} />
        </div>
      </section>

      {/* Social Media Feed */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection>
            <h2 className="text-4xl lg:text-5xl font-pacifico text-center text-gray-900 mb-4">
              come join the fun{" "}
              <span className="text-primary-700">@sleepycare.lb</span>
            </h2>
            <p className="text-center text-gray-700 mb-12">
              New products and news, first on Instagram.
            </p>
          </AnimatedSection>

          {/* Instagram Embeds */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12 max-w-6xl mx-auto">
            <div className="flex justify-center">
              <InstagramEmbed
                url="https://www.instagram.com/p/DSLRCfFkdKS/"
                width="100%"
              />
            </div>
            <div className="flex justify-center">
              <InstagramEmbed
                url="https://www.instagram.com/p/DSMck9NCRvn/"
                width="100%"
              />
            </div>
            <div className="flex justify-center">
              <InstagramEmbed
                url="https://www.instagram.com/p/DSEog3fjOeQ/"
                width="100%"
              />
            </div>
          </div>

          <AnimatedSocialGrid products={bestSellers} />
        </div>
      </section>

      <CTASection />
    </div>
  );
}
