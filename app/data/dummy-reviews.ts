/**
 * Placeholder reviews, so the "Recent Reviews" section can be seen while
 * developing, before any customer has written one. Nobody wrote these: they
 * must never be shown to customers (RecentReviews only uses them in
 * `npm run dev`).
 */
export const DUMMY_REVIEWS = [
  {
    name: "Sample Customer A",
    rating: 5,
    comment:
      "This is a sample review. A customer's own words about the product will show here once their review is approved.",
    daysAgo: 1,
  },
  {
    name: "Sample Customer B",
    rating: 4,
    comment: "A short sample review.",
    daysAgo: 2,
  },
  {
    name: "Sample Customer C",
    rating: 5,
    comment:
      "This is a longer sample review, to see how the card copes with one. Customers can write up to a thousand characters, so only the first few lines show here, and the whole review is on the product's own page, under its Reviews tab, together with everyone else's.",
    daysAgo: 4,
  },
  {
    name: "Sample Customer D",
    rating: 3,
    comment:
      "A sample of a middling review. The newest reviews show whatever their rating is.",
    daysAgo: 5,
  },
  {
    name: "Sample Customer E",
    rating: 5,
    comment: "Another sample review, with two lines or so of text in it.",
    daysAgo: 7,
  },
  {
    name: "Sample Customer F",
    rating: 4,
    comment: "The last sample review in the row.",
    daysAgo: 9,
  },
];
