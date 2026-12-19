import { listCategoriesAction } from "@/app/actions/category";
import {
  listCatalogProductsAction,
  type Product,
} from "@/app/actions/products";
import { formatPrice } from "@/app/utils/format-price";
import { PROMO_BANNER_CLASS } from "@/component/common/Skeletons";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

// The "shop under" banner's price, and what its link narrows the list to.
const UNDER_PRICE = 999;
const CARE_CATEGORY = "skincare";
const PICTURES = 3;

const pictureOf = (product: Product) =>
  product.featureImage || product.galleryImages?.[0] || "";

const categoryOf = (product: Product) =>
  typeof product.category === "string"
    ? product.category
    : (product.category?._id ?? "");

/**
 * A few pictured products for a banner, from different categories as far as
 * they go, leaving out any the other banner already shows.
 */
function pickPictured(products: Product[], taken: Set<string>): Product[] {
  const pictured = products.filter(
    (product) => pictureOf(product) && !taken.has(product._id),
  );
  const seen = new Set<string>();
  const varied = pictured.filter((product) => {
    const category = categoryOf(product);
    if (seen.has(category)) return false;
    seen.add(category);
    return true;
  });
  return [...new Set([...varied, ...pictured])].slice(0, PICTURES);
}

function BannerProducts({ products }: { products: Product[] }) {
  return (
    <div className="absolute inset-y-3 end-2 flex w-[52%] items-center justify-center sm:end-4">
      {products.map((product, index) => (
        <div
          key={product._id}
          className={`relative min-w-0 flex-1 transition-transform duration-500 group-hover:-translate-y-1 ${
            index === 1 ? "h-full" : "h-[78%] self-end"
          }`}
        >
          <Image
            src={pictureOf(product)}
            alt=""
            fill
            unoptimized
            // Multiplied into the banner, so a picture's white background
            // disappears and only the product is left standing. The pictures
            // have wide margins of their own, hence the scale.
            className="scale-160 object-contain sm:scale-140 mix-blend-multiply"
          />
        </div>
      ))}
    </div>
  );
}

function BannerButton({ children }: { children: ReactNode }) {
  return (
    <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-white px-3 py-2 text-[11px] font-semibold whitespace-nowrap text-(--color-black) shadow-md transition-transform group-hover:translate-x-1 sm:mt-4 sm:gap-1.5 sm:px-5 sm:py-2.5 sm:text-sm">
      {children}
      <ChevronRight aria-hidden="true" size={16} />
    </span>
  );
}

/**
 * Two banners side by side (one above the other on phones and tablets): skin and body
 * care, and everything under a price. The words are ours and the pictures are
 * products the shop has right now. (Their light backgrounds stay light in the
 * dark theme — the product pictures need them.)
 */
export async function PromoBanners() {
  const [categoriesRes, underRes] = await Promise.all([
    listCategoriesAction(),
    listCatalogProductsAction({ maxPrice: UNDER_PRICE, limit: 100 }),
  ]);
  const care = (categoriesRes.ok ? (categoriesRes.data ?? []) : []).find(
    (category) => category.slug === CARE_CATEGORY,
  );
  const careRes = care
    ? await listCatalogProductsAction({ category: care._id, limit: 100 })
    : undefined;

  const underProducts = underRes.ok ? (underRes.data?.products ?? []) : [];
  const careProducts = careRes?.ok ? (careRes.data?.products ?? []) : [];
  if (underProducts.length === 0 && careProducts.length === 0) return null;

  const underPicks = pickPictured(underProducts, new Set());
  const carePicks = pickPictured(
    careProducts,
    new Set(underPicks.map((product) => product._id)),
  );

  return (
    <section className="pt-6 sm:pt-8 lg:pt-10" aria-label="Promotions">
      <div className="container">
        <div className="grid gap-3 sm:gap-4 lg:auto-cols-fr lg:grid-flow-col">
          {careProducts.length > 0 && (
            <Link
              href={`/category/${CARE_CATEGORY}`}
              className={`group relative isolate block overflow-hidden bg-linear-to-br from-[#fff6f0] to-[#ffd0b8] ${PROMO_BANNER_CLASS}`}
            >
              <span
                aria-hidden="true"
                className="absolute -end-10 -top-24 -z-10 size-72 rounded-full bg-white/60"
              />
              <BannerProducts products={carePicks} />
              <span className="relative flex h-full w-[50%] flex-col justify-center ps-4 sm:ps-7">
                <span className="text-[11px] font-bold tracking-[0.14em] text-(--color-primary-dark) uppercase sm:text-sm">
                  100% Authentic
                </span>
                <span className="mt-1 font-(family-name:--font-heading) text-xl leading-tight font-extrabold text-(--color-black) sm:text-3xl sm:leading-tight lg:text-2xl xl:text-3xl">
                  Skin & Body Care
                </span>
                <span className="mt-1.5 w-fit -skew-x-6 bg-(--color-primary) px-2.5 py-1 text-xs leading-none font-extrabold tracking-wide text-white uppercase sm:text-base sm:leading-none">
                  Cosmetics
                </span>
                <BannerButton>Browse Products</BannerButton>
              </span>
            </Link>
          )}

          {underProducts.length > 0 && (
            <Link
              href={`/product?maxPrice=${UNDER_PRICE}`}
              className={`group relative isolate block overflow-hidden bg-linear-to-br from-[#fff1dc] to-[#ffdcae] ${PROMO_BANNER_CLASS}`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 start-0 -z-10 w-[50%] bg-linear-to-br from-(--color-primary) to-(--color-primary-dark) [clip-path:polygon(0_0,100%_0,84%_100%,0_100%)]"
              />
              <BannerProducts products={underPicks} />
              <span className="relative flex h-full w-[46%] flex-col justify-center ps-4 sm:ps-7">
                <span className="font-(family-name:--font-logo) text-lg leading-none font-semibold text-white sm:text-2xl sm:leading-none">
                  Shop Under
                </span>
                <span className="mt-1 font-(family-name:--font-logo) text-4xl leading-none font-semibold text-white sm:text-6xl sm:leading-none">
                  {formatPrice(UNDER_PRICE)}
                </span>
                <BannerButton>Find Your Favorite</BannerButton>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export default PromoBanners;
