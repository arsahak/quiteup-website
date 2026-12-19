"use client";

import type { Shop } from "@/app/data/dummy-shops";
import { formatPrice } from "@/app/utils/format-price";
import { BadgeCheck, ChevronLeft, ChevronRight, Store } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

interface ShopsCarouselProps {
  title: string;
  shops: Shop[];
}

const ARROW_CLASS =
  "size-8 rounded-full border border-white/70 bg-white/15 p-0 text-white transition-colors hover:bg-white hover:text-(--color-primary) disabled:opacity-40";

/**
 * A row of shops to swipe or step through, each with three of its products.
 * The dots count how many row-widths there are.
 */
export function ShopsCarousel({ title, shops }: ShopsCarouselProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row || row.clientWidth === 0) return;
    const room = row.scrollWidth - row.clientWidth;
    // A few pixels over is not another page.
    const count = room > 8 ? Math.ceil(room / row.clientWidth) + 1 : 1;
    setPages(count);
    setPage(room > 8 ? Math.round((row.scrollLeft / room) * (count - 1)) : 0);
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [measure]);

  const goTo = (target: number) => {
    const row = rowRef.current;
    if (!row || pages < 2) return;
    const room = row.scrollWidth - row.clientWidth;
    row.scrollTo({ left: (room * target) / (pages - 1), behavior: "smooth" });
  };

  return (
    <div className="overflow-hidden rounded-(--radius-xl) border border-(--color-border) bg-(--color-surface)">
      <div className="relative flex h-14 items-center justify-between gap-4 overflow-hidden bg-linear-to-r from-(--color-primary) to-(--color-primary-dark) px-4">
        <Store
          aria-hidden="true"
          strokeWidth={1}
          className="pointer-events-none absolute top-1 left-[46%] size-20 text-white/15"
        />
        <Store
          aria-hidden="true"
          strokeWidth={1}
          className="pointer-events-none absolute top-1 left-[73%] hidden size-20 text-white/15 sm:block"
        />
        <h2 className="relative truncate text-lg font-bold text-white sm:text-2xl">
          {title}
        </h2>
        {pages > 1 && (
          <div className="relative flex shrink-0 gap-2">
            <button
              type="button"
              aria-label="Previous shops"
              disabled={page === 0}
              onClick={() => goTo(page - 1)}
              className={ARROW_CLASS}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="More shops"
              disabled={page === pages - 1}
              onClick={() => goTo(page + 1)}
              className={ARROW_CLASS}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <div
          ref={rowRef}
          onScroll={measure}
          className="flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
        >
          {shops.map((shop) => (
            <article
              key={shop.id}
              className="w-[88%] shrink-0 snap-start rounded-(--radius-lg) border border-(--color-border) p-3 sm:w-80 sm:p-4"
            >
              <Link
                href={shop.href}
                className="group flex items-center gap-2.5 text-(--color-dark)"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--color-border) leading-none font-extrabold ${shop.logoText.length > 6 ? "text-[7px]" : "text-[9px]"} ${shop.logoClass}`}
                >
                  {shop.logoText}
                </span>
                <h3 className="flex min-w-0 flex-1 items-center gap-1.5 text-base font-semibold">
                  <span className="truncate">{shop.name}</span>
                  {shop.verified && (
                    <BadgeCheck
                      aria-label="Verified"
                      size={17}
                      className="shrink-0 fill-blue-600 text-white"
                    />
                  )}
                </h3>
                <ChevronRight
                  aria-hidden="true"
                  size={18}
                  className="shrink-0 transition-transform group-hover:translate-x-0.5"
                />
              </Link>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {shop.products.map((product) => (
                  <Link
                    key={product.title}
                    href={product.href}
                    className="group min-w-0 text-(--color-dark)"
                  >
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-(--radius-md) border border-(--color-border) bg-white">
                      <Image
                        src={product.image}
                        alt=""
                        fill
                        unoptimized
                        className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                      />
                    </span>
                    <span
                      title={product.title}
                      className="mt-1.5 line-clamp-2 min-h-8 text-xs leading-4 text-(--color-text-muted)"
                    >
                      {product.title}
                    </span>
                    <span className="mt-1 block text-sm leading-tight font-bold">
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="block text-xs leading-tight text-(--color-text-muted) line-through">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>

        {pages > 1 && (
          <div className="mt-3 flex justify-center gap-1.5">
            {Array.from({ length: pages }).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Shops, page ${index + 1} of ${pages}`}
                aria-current={index === page ? "true" : undefined}
                onClick={() => goTo(index)}
                className={`h-2 rounded-full p-0 transition-all ${
                  index === page
                    ? "w-6 bg-(--color-primary)"
                    : "w-2 bg-(--color-border) hover:bg-(--color-text-light)"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ShopsCarousel;
