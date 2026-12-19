import {
  listCatalogProductsAction,
  type Product,
} from "@/app/actions/products";
import { BestForGrid } from "@/component/home/BestForGrid";
import { OFFERS_PER_ROW } from "@/component/common/Skeletons";
import { OfferCards, type OfferCard } from "@/component/home/OfferCards";

// The most deals the row turns through, and how many products are looked at
// to find them.
const MAX_DEALS = OFFERS_PER_ROW * 3;
const DEAL_SEARCH_LIMIT = 100;

const percentOff = (product: Product) =>
  typeof product.discountPrice === "number" &&
  product.discountPrice < product.price
    ? Math.round(
        ((product.price - product.discountPrice) / product.price) * 100,
      )
    : 0;

const pictureOf = (product: Product) =>
  product.featureImage || product.galleryImages?.[0] || undefined;

/**
 * The products that are discounted right now, biggest saving first. Each card
 * is built around the product's picture, so products without one are left out
 * — unless the rest can't fill the row, when they follow after.
 */
function dealCards(products: Product[]): OfferCard[] {
  const deals = products
    .map((product) => ({ product, off: percentOff(product) }))
    .filter(({ off }) => off > 0)
    .sort((a, b) => b.off - a.off);
  const pictured = deals.filter(({ product }) => pictureOf(product));
  const shown =
    pictured.length >= OFFERS_PER_ROW
      ? pictured
      : [...pictured, ...deals.filter(({ product }) => !pictureOf(product))];

  return shown
    .slice(0, MAX_DEALS)
    .map(({ product, off }) => ({
      id: product._id,
      // A "buy this, get that free" product is a gift before it is a discount.
      hasGift: /\bfree\b/i.test(product.title),
      title: product.title,
      image: pictureOf(product),
      percentOff: off,
      price: product.discountPrice as number,
      originalPrice: product.price,
      href: `/product/${product.slug || product._id}`,
    }));
}

/**
 * The homepage's row of offers, under the banner. With too few products
 * discounted to fill it, the "best for" cards take the row instead.
 */
export async function OfferGrid() {
  const res = await listCatalogProductsAction({ limit: DEAL_SEARCH_LIMIT });
  const offers = dealCards(res.ok ? (res.data?.products ?? []) : []);
  if (offers.length < OFFERS_PER_ROW) return <BestForGrid />;

  return (
    <section className="pt-3 sm:pt-4 lg:pt-5" aria-label="Offers">
      <div className="container">
        <OfferCards offers={offers} />
      </div>
    </section>
  );
}

export default OfferGrid;
