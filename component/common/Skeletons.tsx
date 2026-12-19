// The grey placeholders shown while a page or a part of one is loading —
// each laid out like what it stands in for, so nothing jumps when the real
// content replaces it.

/** One product card: its picture, then two lines of text and a price. */
function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-(--radius-lg) border border-(--color-border) bg-(--color-surface)">
      <div className="skeleton aspect-square" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-3 w-20 rounded-full" />
        <div className="skeleton h-4 w-full rounded-full" />
        <div className="skeleton h-4 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

// Product cards across the whole page width: five to a row on wide screens.
// (The product list has its filters beside it, so it stops at four.)
export const WIDE_PRODUCT_GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

/** A grid of product cards. */
export function ProductGridSkeleton({
  count = 8,
  wide = false,
}: {
  count?: number;
  /** For a grid that has the whole page width to itself. */
  wide?: boolean;
}) {
  return (
    <div
      className={
        wide
          ? WIDE_PRODUCT_GRID_CLASS
          : "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      }
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

/** The gradient title banner the inner pages open with. */
function PageBannerSkeleton() {
  return <div className="skeleton h-[5.5rem] rounded-(--radius-2xl) sm:h-24" />;
}

/**
 * Any inner page: its title banner, then a few blocks of content. The
 * stand-in for pages that have no skeleton of their own.
 */
export function PageSkeleton() {
  return (
    <div className="container py-8" aria-busy="true">
      <span className="sr-only" role="status">
        Loading…
      </span>
      <PageBannerSkeleton />
      <div className="mt-8 space-y-4">
        <div className="skeleton h-6 w-1/3 rounded-full" />
        <div className="skeleton h-4 w-full rounded-full" />
        <div className="skeleton h-4 w-full rounded-full" />
        <div className="skeleton h-4 w-3/4 rounded-full" />
      </div>
      <div className="mt-8">
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}

/**
 * A product list page (all products, a category): the title banner, the
 * filter sidebar on desktop, and the grid of products.
 */
export function ListingSkeleton() {
  return (
    <div className="container py-8" aria-busy="true">
      <span className="sr-only" role="status">
        Loading products…
      </span>
      <PageBannerSkeleton />
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[2fr_8fr]">
        <div className="hidden space-y-4 lg:block">
          <div className="skeleton h-28 rounded-(--radius-lg)" />
          <div className="skeleton h-72 rounded-(--radius-lg)" />
          <div className="skeleton h-40 rounded-(--radius-lg)" />
        </div>
        <div>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div className="skeleton h-9 w-40 rounded-full" />
            <div className="skeleton h-9 w-32 rounded-full" />
          </div>
          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}

// The homepage's row of offers, shared with its skeleton: five cards side by
// side on a desktop; below that a single row that scrolls sideways. (The
// count lives here, not in OfferCards: a server component can't read a plain
// value out of a "use client" file.)
export const OFFERS_PER_ROW = 5;
export const OFFER_ROW_CLASS =
  "-mx-4 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden";
export const OFFER_CARD_CLASS =
  "h-68 w-[62%] shrink-0 snap-start sm:w-[36%] lg:h-72 lg:w-auto";

export function OfferRowSkeleton() {
  return (
    <section className="pt-3 sm:pt-4 lg:pt-5" aria-hidden="true">
      <div className="container">
        <div className={OFFER_ROW_CLASS}>
          {Array.from({ length: OFFERS_PER_ROW }).map((_, index) => (
            <div
              key={index}
              className={`skeleton rounded-(--radius-xl) ${OFFER_CARD_CLASS}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** The homepage's "Just For You": a heading and two rows of products. */
export function JustForYouSkeleton() {
  return (
    <section className="pt-6 sm:pt-8 lg:pt-10" aria-hidden="true">
      <div className="container">
        <div className="skeleton h-8 w-44 rounded-full" />
        <div className="mt-6">
          <ProductGridSkeleton count={10} wide />
        </div>
      </div>
    </section>
  );
}

// The homepage's two promotion banners, shared with their skeleton.
export const PROMO_BANNER_CLASS = "h-44 rounded-(--radius-xl) sm:h-52";

export function PromoBannersSkeleton() {
  return (
    <section className="pt-6 sm:pt-8 lg:pt-10" aria-hidden="true">
      <div className="container">
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
          <div className={`skeleton ${PROMO_BANNER_CLASS}`} />
          <div className={`skeleton ${PROMO_BANNER_CLASS}`} />
        </div>
      </div>
    </section>
  );
}

/**
 * The homepage as it opens: the hero banner, the row of offers,
 * and the first products.
 */
export function HomeSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Loading…
      </span>
      <section className="pt-3 sm:pt-4 lg:pt-5">
        <div className="container">
          {/* The banner, and beside it on wide screens the app card. */}
          <div className="lg:aspect-[7/2] xl:grid xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-5 2xl:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="skeleton aspect-[12/5] rounded-(--radius-xl) sm:rounded-(--radius-2xl) lg:aspect-auto lg:h-full" />
            <div className="skeleton hidden rounded-(--radius-2xl) xl:block" />
          </div>
        </div>
      </section>
      <OfferRowSkeleton />
      <section className="pt-3 pb-8 sm:pt-4 sm:pb-10 lg:pt-5">
        <div className="container">
          <div className="skeleton h-8 w-52 rounded-full" />
          <div className="mt-6">
            <ProductGridSkeleton count={10} wide />
          </div>
        </div>
      </section>
    </div>
  );
}
