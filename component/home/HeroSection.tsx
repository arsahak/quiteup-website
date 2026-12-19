"use client";

import type { Dictionary } from "@/app/dictionaries";
import { AppPromoCard } from "@/component/home/AppPromoCard";
import { easeSmooth } from "@/component/motion/variants";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface HeroSectionProps {
  dict: Dictionary;
}

interface HeroSlide {
  id: string;
  /** A finished campaign banner — its text is part of the picture. */
  imageSrc: string;
  imageAlt: string;
  href: string;
  /** Which part stays in view on desktop: an object-position class. */
  focus: string;
}

// Banners live in /public/assets/herosilder and are made 12:5 —
// 2400 × 1000 px. On phones and tablets the panel is that same shape, so the
// whole banner shows. On desktop the row is wider for its height (7:2), so
// the banner doesn't grow too tall. It fills that row until there is space
// for the app card beside it (from `xl`). Either way some of the picture's
// height is cut away there — about a third of it without the card, a tenth
// with it — and `focus` says which part to keep.
const slides: HeroSlide[] = [
  {
    id: "cosmetics",
    imageSrc: "/assets/herosilder/banner1.png",
    imageAlt:
      "100% authentic cosmetics — shop original beauty products. Special offer, up to 50% off",
    href: "/product",
    focus: "lg:object-[50%_42%]",
  },
  {
    id: "winter-offer",
    imageSrc: "/assets/herosilder/banner2.png",
    imageAlt: "Winter Offer — special winter deals, best discounts, limited time",
    href: "/product",
    focus: "lg:object-[50%_35%]",
  },
  {
    id: "nirvana",
    imageSrc: "/assets/herosilder/banner3.png",
    imageAlt: "Nirvana, makeup brand from Bangladesh — unleash your true color",
    href: "/category/makeup",
    focus: "lg:object-[50%_25%]",
  },
];

const HERO_AUTOPLAY_MS = 4000;

export function HeroSection({ dict }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  useEffect(() => {
    if (isHeroPaused) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, HERO_AUTOPLAY_MS);

    return () => clearInterval(timer);
  }, [activeSlide, isHeroPaused]);

  const goToSlide = useCallback((index: number) => {
    setActiveSlide(((index % slides.length) + slides.length) % slides.length);
  }, []);

  const activeHero = slides[activeSlide];

  return (
    <section className="pt-3 sm:pt-4 lg:pt-5">
      <div className="container">
        {/* The banners carry the visible headline, so the page's own heading
            is for screen readers and search engines only. */}
        <h1 className="sr-only">QuiteUp</h1>

        <div className="lg:aspect-[7/2] xl:grid xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-5 2xl:grid-cols-[minmax(0,1fr)_20rem]">
          {/* Banner carousel — pauses while pointed at or focused. */}
          <div
            // The panel's height follows from how wide it is; on desktop it
            // is the row's.
            className="relative isolate aspect-[12/5] lg:aspect-auto lg:h-full overflow-hidden rounded-(--radius-xl) bg-black shadow-(--shadow-lg) sm:rounded-(--radius-2xl)"
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
            onFocusCapture={() => setIsHeroPaused(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setIsHeroPaused(false);
              }
            }}
          >
            <AnimatePresence initial={false} mode="sync">
              <motion.div
                key={activeHero.id}
                initial={{ opacity: 0, x: 72 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -72 }}
                transition={{ duration: 0.7, ease: easeSmooth }}
                className="absolute inset-0"
                aria-live="polite"
              >
                <Link href={activeHero.href} className="absolute inset-0 block">
                  <Image
                    src={activeHero.imageSrc}
                    alt={activeHero.imageAlt}
                    fill
                    // The first banner is the page's main picture.
                    priority={activeSlide === 0}
                    // Next.js sends each device a copy no bigger than it
                    // needs: full width, or what the app card leaves.
                    sizes="(min-width: 1536px) 1148px, (min-width: 1280px) 924px, 100vw"
                    className={`object-cover ${activeHero.focus}`}
                  />
                </Link>
              </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-1.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:bottom-3">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`${dict.common.next} ${index + 1}`}
                  aria-current={activeSlide === index ? "true" : undefined}
                  style={{ height: 4, padding: 0 }}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    activeSlide === index
                      ? "w-7 bg-white"
                      : "w-2 bg-white/55 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
          <AppPromoCard className="hidden xl:flex" />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
