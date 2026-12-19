import {
  listCatalogProductsAction,
  listProductReviewsAction,
  type Product,
} from "@/app/actions/products";
import {
  REVIEW_VIDEOS,
  SAMPLE_REVIEW_VIDEOS,
} from "@/app/data/review-videos";
import type { Dictionary } from "@/app/dictionaries";
import { resolveReviewVideo } from "@/app/utils/resolve-review-video";
import { ReviewVideos } from "@/component/home/ReviewVideos";
import { FadeIn } from "@/component/motion/FadeIn";
import { BadgeCheck, ChevronRight, Quote, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface RecentReviewsProps {
  dict: Dictionary;
}

interface ReviewCard {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
  product: Product;
}

const COUNT = 6;
const SEARCH_LIMIT = 100;
// The API only lists reviews one product at a time, so this is the most
// products asked about for one visit to the homepage.
const MAX_REVIEWED_PRODUCTS = 30;
const MAX_VIDEOS = 12;

const pictureOf = (product: Product) =>
  product.featureImage || product.galleryImages?.[0] || "";

/** "Rahim Uddin" → "Rahim U.": the homepage needn't give the full name. */
function shortName(firstName?: string, lastName?: string) {
  const first = firstName?.trim() ?? "";
  const last = lastName?.trim() ?? "";
  if (!first) return "Verified Buyer";
  return last ? `${first} ${[...last][0].toUpperCase()}.` : first;
}

/** The newest approved reviews across the catalogue, whatever their rating. */
async function recentReviews(products: Product[]): Promise<ReviewCard[]> {
  const reviewed = products
    .filter((product) => (product.reviewCount ?? 0) > 0)
    .slice(0, MAX_REVIEWED_PRODUCTS);
  const lists = await Promise.all(
    reviewed.map(async (product) => {
      const res = await listProductReviewsAction(product._id, { limit: COUNT });
      return (res.ok ? (res.data?.reviews ?? []) : []).map((review) => ({
        id: review._id,
        name: shortName(review.customer?.firstName, review.customer?.lastName),
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
        product,
      }));
    }),
  );
  return lists
    .flat()
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, COUNT);
}

function Stars({ rating }: { rating: number }) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className="flex items-center gap-0.5"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          size={16}
          className={
            index < Math.round(rating)
              ? "fill-(--color-warning) text-(--color-warning)"
              : "text-(--color-border)"
          }
        />
      ))}
    </span>
  );
}

/**
 * The shop's review videos, and under them what customers last wrote about
 * what they bought: approved reviews only, and only someone whose order was
 * delivered and paid can write one. With neither, the section isn't there at
 * all — except in `npm run dev`, where labelled sample videos stand in.
 */
export async function RecentReviews({ dict }: RecentReviewsProps) {
  const isSample =
    REVIEW_VIDEOS.length === 0 && process.env.NODE_ENV !== "production";
  const links = isSample ? SAMPLE_REVIEW_VIDEOS : REVIEW_VIDEOS;

  const [res, resolved] = await Promise.all([
    listCatalogProductsAction({ limit: SEARCH_LIMIT }),
    Promise.all(links.slice(0, MAX_VIDEOS).map(resolveReviewVideo)),
  ]);
  const videos = resolved.filter((video) => video !== null);
  const reviews = await recentReviews(
    res.ok ? (res.data?.products ?? []) : [],
  );
  if (videos.length === 0 && reviews.length === 0) return null;

  return (
    <section className="py-6 sm:py-8 lg:py-10">
      <div className="container">
        <FadeIn className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="section-title">{dict.home.recent_reviews}</h2>
          {isSample && (
            <span className="rounded-full bg-(--color-primary-faint) px-3 py-1 text-xs font-semibold text-(--color-primary-dark) dark:text-(--color-primary-light)">
              Sample videos, hidden on the live site
            </span>
          )}
        </FadeIn>

        {videos.length > 0 && (
          <div className="mt-6">
            <ReviewVideos videos={videos} />
          </div>
        )}

        {/* Swiped through on phones and tablets, a grid from desktop up. */}
        {reviews.length > 0 && (
          <div className="mt-6 flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] sm:gap-4 lg:grid lg:grid-cols-3 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
            {reviews.map((review) => {
              const picture = pictureOf(review.product);
              return (
                <article
                  key={review.id}
                  className="relative flex w-[85%] shrink-0 snap-start flex-col rounded-(--radius-xl) border border-(--color-border) bg-(--color-surface) p-4 sm:w-80 sm:p-5 lg:w-auto"
                >
                  <Quote
                    aria-hidden="true"
                    size={36}
                    className="absolute end-4 top-4 fill-(--color-primary-faint) text-transparent"
                  />
                  <Stars rating={review.rating} />
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed wrap-anywhere text-(--color-text)">
                    {review.comment}
                  </p>

                  <div className="mt-auto flex items-center gap-3 pt-4">
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--color-primary) text-sm font-bold text-white"
                    >
                      {[...review.name][0].toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-(--color-dark)">
                        {review.name}
                      </h3>
                      <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-(--color-text-muted)">
                        <span className="inline-flex items-center gap-1 font-medium text-(--color-success)">
                          <BadgeCheck aria-hidden="true" size={14} />
                          Verified Purchase
                        </span>
                        <time dateTime={review.createdAt}>
                          {new Date(review.createdAt).toLocaleDateString("en", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            timeZone: "Asia/Dhaka",
                          })}
                        </time>
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/product/${review.product.slug}`}
                    className="group mt-4 flex items-center gap-3 rounded-(--radius-lg) bg-(--color-muted) p-2 text-(--color-dark) dark:bg-(--color-surface-raised)"
                  >
                    {picture && (
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-(--radius-md) bg-white">
                        <Image
                          src={picture}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain p-0.5"
                        />
                      </span>
                    )}
                    <span className="line-clamp-2 min-w-0 flex-1 text-xs leading-4 font-medium">
                      {review.product.title}
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      size={16}
                      className="shrink-0 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default RecentReviews;
