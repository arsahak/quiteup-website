// PLACEHOLDER DATA for the homepage's "Shops on QuiteUp" row. None of it is
// real: these companies have not opened a shop here, and the products, prices
// and pictures (from dummyjson.com) are made up to show the design. The row
// is therefore left out of the live site — see component/home/ShopsRow.tsx.
// Replace it with the shop's own vendors before turning it on there.

export interface ShopProduct {
  title: string;
  image: string;
  price: number;
  originalPrice?: number;
  href: string;
}

export interface Shop {
  id: string;
  name: string;
  /** Drawn in a circle in place of a logo. */
  logoText: string;
  logoClass: string;
  verified: boolean;
  href: string;
  products: ShopProduct[];
}

const item = (
  title: string,
  image: string,
  price: number,
  originalPrice?: number,
): ShopProduct => ({
  title,
  image: `/assets/dummy-shops/${image}.webp`,
  price,
  originalPrice,
  href: "/product",
});

const shop = (
  name: string,
  logoText: string,
  logoClass: string,
  products: ShopProduct[],
): Shop => ({
  id: name.toLowerCase().replace(/\s+/g, "-"),
  name,
  logoText,
  logoClass,
  verified: true,
  href: "/product",
  products,
});

export const DUMMY_SHOPS: Shop[] = [
  shop("Lotto Bangladesh", "LOTTO", "bg-white text-black", [
    item("Retro Runner Sneakers", "mens-shoes-2", 2490, 3200),
    item("Street Low Sneakers", "mens-shoes-3", 2890, 3500),
    item("Classic White Trainers", "mens-shoes-4", 1990),
  ]),
  shop("Apex", "APEX", "bg-red-600 text-white", [
    item("Black Pointed Heels", "womens-shoes-0", 1790, 2290),
    item("Golden Party Heels", "womens-shoes-2", 1990, 2490),
    item("Tan Leather Handbag", "womens-bags-1", 2650, 3100),
  ]),
  shop("Richman", "RICHMAN", "bg-neutral-900 text-white", [
    item("Blue Check Shirt", "mens-shirts-0", 1450, 1850),
    item("Red Plaid Shirt", "mens-shirts-2", 1390, 1750),
    item("Floral Half Sleeve Shirt", "mens-shirts-3", 1190),
  ]),
  shop("Bata Bangladesh", "Bata", "bg-white text-red-600", [
    item("Black Strap Sandals", "womens-shoes-1", 1290, 1590),
    item("Black Office Heels", "womens-shoes-3", 1890, 2290),
    item("Red Classic Heels", "womens-shoes-4", 1990),
  ]),
  shop("Yellow", "YELLOW", "bg-yellow-400 text-black", [
    item("Polka Dot Frock", "tops-0", 1650, 2100),
    item("Palm Print Maxi Dress", "tops-1", 2250, 2800),
    item("Teal Check Shirt", "mens-shirts-4", 1490),
  ]),
  shop("Aarong", "AARONG", "bg-orange-700 text-white", [
    item("Maroon Long Dress", "womens-dresses-4", 3450),
    item("Floral Evening Gown", "womens-dresses-0", 4200, 4900),
    item("White Leather Backpack", "womens-bags-3", 2750, 3200),
  ]),
  shop("Infinity", "INFINITY", "bg-sky-900 text-white", [
    item("Grey Button Dress", "tops-2", 1890, 2350),
    item("Aviator Sunglasses", "sunglasses-1", 890, 1200),
    item("Black Structured Handbag", "womens-bags-4", 2390),
  ]),
  shop("Ecstasy", "ECSTASY", "bg-white text-neutral-900", [
    item("Red Evening Gown", "womens-dresses-1", 3990, 4800),
    item("Black Evening Gown", "womens-dresses-2", 3790, 4500),
    item("Clubmaster Sunglasses", "sunglasses-0", 950),
  ]),
];
