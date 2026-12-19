import { Suspense } from "react";
import { staticPageMetadata } from "@/app/data/seo";
import { getDictionary } from "@/app/dictionaries";
import {
  JustForYouSkeleton,
  OfferRowSkeleton,
  PromoBannersSkeleton,
} from "@/component/common/Skeletons";
import { FeaturedProducts } from "@/component/home/FeaturedProducts";
import { HeroSection } from "@/component/home/HeroSection";
import { JustForYou } from "@/component/home/JustForYou";
import { OfferGrid } from "@/component/home/OfferGrid";
import { PromoBanners } from "@/component/home/PromoBanners";
import { RecentReviews } from "@/component/home/RecentReviews";
import SecureShipping from "@/component/home/SecureShipping";
import { SellerBanner } from "@/component/home/SellerBanner";
import { ShopsRow } from "@/component/home/ShopsRow";

export const metadata = staticPageMetadata("/");

// (This page sits in its own "(home)" folder — which doesn't change its
// address — so it can have a loading skeleton shaped like the homepage.)
export default async function Home() {
  const dict = await getDictionary();

  return (
    <>
      <HeroSection dict={dict} />
      {/* The sections that wait on the catalogue are sent as they become
          ready, each behind its own placeholder — so the page itself opens
          at once instead of waiting for the slowest of them. */}
      <Suspense fallback={<OfferRowSkeleton />}>
        <OfferGrid />
      </Suspense>
      <Suspense fallback={<JustForYouSkeleton />}>
        <JustForYou dict={dict} />
      </Suspense>
      <ShopsRow />
      <FeaturedProducts dict={dict} />
      <Suspense fallback={<PromoBannersSkeleton />}>
        <PromoBanners />
      </Suspense>
      <SellerBanner dict={dict} />
      {/* No placeholder: until there are reviews, there is no section. */}
      <Suspense fallback={null}>
        <RecentReviews dict={dict} />
      </Suspense>
      <SecureShipping />
    </>
  );
}
