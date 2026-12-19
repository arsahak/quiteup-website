import { DUMMY_SHOPS } from "@/app/data/dummy-shops";
import { ShopsCarousel } from "@/component/home/ShopsCarousel";

/**
 * The homepage's "Shops on QuiteUp" row. Its shops are placeholders carrying
 * real companies' names, so customers never get to see it: it only shows while
 * developing (`npm run dev`). Once the shops are real, swap them in and drop
 * the check.
 */
export function ShopsRow() {
  if (process.env.NODE_ENV === "production") return null;

  return (
    <section className="pt-6 sm:pt-8 lg:pt-10">
      <div className="container">
        <ShopsCarousel title="Shops on QuiteUp" shops={DUMMY_SHOPS} />
      </div>
    </section>
  );
}

export default ShopsRow;
