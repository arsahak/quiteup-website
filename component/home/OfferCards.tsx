"use client";

import { formatPrice } from "@/app/utils/format-price";
import {
  OFFERS_PER_ROW,
  OFFER_CARD_CLASS,
  OFFER_ROW_CLASS,
} from "@/component/common/Skeletons";
import { easeSmooth } from "@/component/motion/variants";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgePercent,
  Flame,
  Gift,
  PiggyBank,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

/** A product on offer: what it costs now, and what it cost before. */
export interface OfferCard {
  id: string;
  /** Comes with something free — named for that instead of the saving. */
  hasGift: boolean;
  title: string;
  image?: string;
  percentOff: number;
  price: number;
  originalPrice: number;
  href: string;
}

const ROTATE_MS = 4500;

/**
 * The name and color of each place in the row, so the five cards side by side
 * are always five different deals. None of them says the offer is about to
 * end: the prices carry no end date.
 */
const DEALS: { name: string; icon: LucideIcon; gradient: string }[] = [
  {
    name: "Hot Deal",
    icon: Zap,
    gradient: "from-(--color-primary) to-(--color-primary-dark)",
  },
  {
    name: "Mega Deal",
    icon: Flame,
    gradient: "from-(--color-black) to-[#4a1a02]",
  },
  {
    name: "Super Saver",
    icon: PiggyBank,
    gradient: "from-(--color-primary-dark) to-[#4a1a02]",
  },
  {
    name: "Special Offer",
    icon: Sparkles,
    gradient: "from-(--color-black) to-(--color-primary-dark)",
  },
  {
    name: "Smart Buy",
    icon: BadgePercent,
    gradient: "from-[#4a1a02] to-(--color-primary)",
  },
];

/**
 * Five offers at a time, moving on to the next five every few seconds. The
 * row waits while it is pointed at or focused, so a card never changes just
 * as it is being clicked.
 */
export function OfferCards({ offers }: { offers: OfferCard[] }) {
  const [page, setPage] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  // Products whose picture failed to load — they show the deal's icon instead.
  const [brokenImages, setBrokenImages] = useState<Set<string>>(new Set());

  const rotates = offers.length > OFFERS_PER_ROW;
  // The list wraps around, so the row is always full.
  const visible = Array.from(
    { length: Math.min(OFFERS_PER_ROW, offers.length) },
    (_, slot) => (page * OFFERS_PER_ROW + slot) % offers.length,
  );

  useEffect(() => {
    if (!rotates || isPaused) return;
    const timer = setInterval(() => setPage((p) => p + 1), ROTATE_MS);
    return () => clearInterval(timer);
  }, [rotates, isPaused]);

  // Fetch the pictures of the offers still to come, so a card that changes
  // never shows an empty box while its picture loads.
  useEffect(() => {
    for (const { image } of offers.slice(OFFERS_PER_ROW)) {
      if (image) new window.Image().src = image;
    }
  }, [offers]);

  return (
    <div
      className={OFFER_ROW_CLASS}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      {visible.map((offerIndex, slot) => {
        const offer = offers[offerIndex];
        const deal = DEALS[slot % DEALS.length];
        const Icon = offer.hasGift ? Gift : deal.icon;
        const showImage = !!offer.image && !brokenImages.has(offer.id);

        return (
          <div
            key={slot}
            className={`relative overflow-hidden rounded-(--radius-xl) ${OFFER_CARD_CLASS}`}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -32 }}
                transition={{
                  duration: 0.55,
                  ease: easeSmooth,
                  delay: slot * 0.06,
                }}
                className="absolute inset-0"
              >
                <Link
                  href={offer.href}
                  className={`group relative flex h-full flex-col gap-2.5 bg-linear-to-br ${deal.gradient} p-3.5 text-white hover:text-white`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 text-[11px] leading-none font-bold tracking-[0.1em] text-white/85 uppercase">
                      <Icon size={14} className="shrink-0" />
                      <span className="truncate py-0.5">
                        {offer.hasGift ? "Free Gift" : deal.name}
                      </span>
                    </span>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 transition-transform group-hover:translate-x-1">
                      <ArrowRight size={14} />
                    </span>
                  </span>

                  {/* Product pictures come on white, so they sit on white. */}
                  <span className="relative block min-h-0 flex-1 overflow-hidden rounded-(--radius-lg) bg-white">
                    {showImage ? (
                      <Image
                        src={offer.image as string}
                        alt=""
                        fill
                        unoptimized
                        // Near the top of the page, and already fetched by the
                        // time a card changes: no reason to wait.
                        loading="eager"
                        sizes="(min-width: 1024px) 20vw, 62vw"
                        onError={() =>
                          setBrokenImages((broken) =>
                            new Set(broken).add(offer.id),
                          )
                        }
                        className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.25}
                        size={56}
                        className="absolute inset-0 m-auto text-(--color-primary)/40"
                      />
                    )}
                  </span>

                  <span className="block">
                    <span className="line-clamp-2 text-sm leading-snug font-bold break-words xl:text-base xl:leading-snug">
                      {offer.title}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 leading-none">
                      <span className="rounded-full bg-(--color-sale) px-2 py-1 text-[11px] leading-none font-extrabold whitespace-nowrap">
                        {offer.percentOff}% OFF
                      </span>
                      <span className="text-base leading-none font-extrabold xl:text-lg xl:leading-none">
                        {formatPrice(offer.price)}
                      </span>
                      <span className="text-xs leading-none text-white/75 line-through">
                        {formatPrice(offer.originalPrice)}
                      </span>
                    </span>
                  </span>
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default OfferCards;
