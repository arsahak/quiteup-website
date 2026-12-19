import {
  listCatalogProductsAction,
  type Product,
} from "@/app/actions/products";
import type { Dictionary } from "@/app/dictionaries";
import { WIDE_PRODUCT_GRID_CLASS } from "@/component/common/Skeletons";
import { FadeIn } from "@/component/motion/FadeIn";
import { ProductCard } from "@/component/product/ProductCard";
import {
  CATALOG_CARD_ICONS,
  toCatalogCardProduct,
} from "@/component/product/catalogProductCard";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface JustForYouProps {
  dict: Dictionary;
}

const COUNT = 10;
const SEARCH_LIMIT = 100;
// Featured Products, right below, opens on this many from the top of the list.
const FEATURED_COUNT = 15;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Ten products with a picture, from past the ones Featured Products opens
 * on, moving along the list every day. While too few products have pictures
 * for that, the last ones that do are used: some then show up in Featured
 * Products too, but at its far end instead of right underneath.
 */
function pickProducts(products: Product[]): Product[] {
  const pictured = products.filter(
    (product) => product.featureImage || product.galleryImages?.[0],
  );
  const rest = pictured.slice(FEATURED_COUNT);
  if (rest.length < COUNT) return pictured.slice(-COUNT);

  const start = (Math.floor(Date.now() / DAY_MS) * COUNT) % rest.length;
  return Array.from(
    { length: COUNT },
    (_, index) => rest[(start + index) % rest.length],
  );
}

/** The homepage's "Just For You" picks, above Featured Products. */
export async function JustForYou({ dict }: JustForYouProps) {
  const res = await listCatalogProductsAction({ limit: SEARCH_LIMIT });
  const products = pickProducts(res.ok ? (res.data?.products ?? []) : []);
  if (products.length === 0) return null;

  return (
    <section className="pt-6 sm:pt-8 lg:pt-10">
      <div className="container">
        <FadeIn className="flex items-end justify-between gap-4">
          <h2 className="section-title">{dict.home.just_for_you}</h2>
          <Link
            href="/product"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-(--color-primary) transition-colors hover:text-(--color-primary-dark)"
          >
            {dict.common.view_all}
            <ArrowRight size={15} />
          </Link>
        </FadeIn>

        <div className={`mt-6 ${WIDE_PRODUCT_GRID_CLASS}`}>
          {products.map((product, index) => {
            const Icon = CATALOG_CARD_ICONS[index % CATALOG_CARD_ICONS.length];
            return (
              <FadeIn
                key={product._id}
                delay={Math.min(index, 4) * 0.05}
                // Full height of the grid cell, so the card inside can fill it.
                className="h-full"
              >
                <ProductCard
                  addToCartLabel={dict.common.add_to_cart}
                  product={toCatalogCardProduct(product, index)}
                  icon={
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.25}
                      size={64}
                      className="absolute inset-0 m-auto text-white/90"
                    />
                  }
                />
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default JustForYou;
