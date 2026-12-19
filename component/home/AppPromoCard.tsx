import { Gift, PackageCheck, Star, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { IconType } from "react-icons";
import { FaApple, FaGooglePlay } from "react-icons/fa";

/**
 * What is known about the QuiteUp app. Everything left empty stays off the
 * card, so fill a line in only once it is true.
 */
const APP: {
  /** The app's page in each store. Until then its button says "Coming soon". */
  playStoreUrl: string;
  appStoreUrl: string;
  /** "৳250 OFF" — needs a working first-order coupon behind it. */
  firstOrderOffer: string;
  /** "50K+" downloads on Google Play. */
  downloads: string;
} = {
  playStoreUrl: "",
  appStoreUrl: "",
  firstOrderOffer: "",
  downloads: "",
};

const isOut = Boolean(APP.playStoreUrl || APP.appStoreUrl);

const PERKS: { icon: LucideIcon; text: string }[] = [
  { icon: PackageCheck, text: "Easy Order Tracking" },
  { icon: Gift, text: "Exclusive App Offers" },
];

function StoreButton({
  icon: Icon,
  store,
  lead,
  href,
}: {
  icon: IconType;
  store: string;
  /** The small line above the store's name, once the app is in it. */
  lead: string;
  href: string;
}) {
  const className =
    "flex min-h-0 flex-1 items-center gap-2 rounded-(--radius-md) bg-black px-2.5 text-white";
  const content = (
    <>
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <span className="min-w-0">
        <span className="block text-[9px] leading-tight text-white/80">
          {href ? lead : "Coming soon on"}
        </span>
        <span className="block truncate text-sm leading-tight font-semibold">
          {store}
        </span>
      </span>
    </>
  );

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} transition-opacity hover:text-white hover:opacity-85`}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

/**
 * The QuiteUp app, beside the homepage's banner. It fills the height it is
 * given (352px at the least) and has no height of its own.
 */
export function AppPromoCard({ className = "" }: { className?: string }) {
  return (
    <aside
      aria-label="QuiteUp app"
      className={`flex-col justify-between rounded-(--radius-2xl) border border-(--color-border) bg-(--color-surface) p-4 2xl:p-5 ${className}`}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-(--radius-md) bg-(--color-primary) font-(family-name:--font-logo) text-2xl leading-none font-semibold text-white"
        >
          Q
        </span>
        <p className="font-(family-name:--font-heading) text-lg leading-none font-extrabold text-(--color-dark) 2xl:text-xl 2xl:leading-none">
          TRY <span className="text-(--color-primary)">QuiteUp</span> APP
        </p>
      </div>

      <div className="rounded-(--radius-lg) bg-linear-to-br from-(--color-primary) to-(--color-primary-dark) px-3 py-3 text-center text-white 2xl:py-4">
        {APP.downloads && (
          <p className="mb-1 flex items-center justify-center gap-1.5 text-xs leading-tight font-semibold text-white">
            <Star
              aria-hidden="true"
              className="size-3.5 fill-amber-400 text-amber-400"
            />
            {APP.downloads} downloads on Google Play
          </p>
        )}
        <p className="text-xs leading-tight text-white/90 2xl:text-sm">
          {APP.firstOrderOffer
            ? "Download the app and get"
            : "Shopping made easier"}
        </p>
        <p className="my-1 text-2xl leading-tight font-extrabold text-white">
          {APP.firstOrderOffer || (isOut ? "Get the App" : "Coming Soon")}
        </p>
        <p className="text-xs leading-tight text-white/90 2xl:text-sm">
          {APP.firstOrderOffer ? "on your first order" : "on Android & iPhone"}
        </p>
      </div>

      <div className="space-y-1.5 2xl:space-y-2.5">
        {PERKS.map(({ icon: Icon, text }) => (
          <p
            key={text}
            className="flex items-center gap-2 text-xs leading-tight font-semibold text-(--color-dark) 2xl:text-sm"
          >
            <Icon
              aria-hidden="true"
              size={16}
              className="shrink-0 text-(--color-primary)"
            />
            {text}
          </p>
        ))}
      </div>

      <div>
        <div className="flex gap-2.5">
          {/* Opens www.quiteup.com. Draw a new one for the app's own link. */}
          <Image
            src="/assets/app/qr.svg"
            alt="QR code that opens www.quiteup.com"
            width={84}
            height={84}
            unoptimized
            className="size-21 shrink-0 rounded-(--radius-sm) 2xl:size-24"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <StoreButton
              icon={FaGooglePlay}
              store="Google Play"
              lead="GET IT ON"
              href={APP.playStoreUrl}
            />
            <StoreButton
              icon={FaApple}
              store="App Store"
              lead="Download on the"
              href={APP.appStoreUrl}
            />
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-tight text-(--color-text-muted)">
          Scan the QR code to shop on your phone
        </p>
      </div>
    </aside>
  );
}

export default AppPromoCard;
