import type { ReviewVideo } from "@/app/data/review-videos";

export type VideoPlatform = "youtube" | "tiktok" | "facebook";

/** A video ready to show: where it plays, and what its card says. */
export interface PlayableVideo {
  platform: VideoPlatform;
  /** The video's own page. */
  url: string;
  /** The platform's player. */
  embedUrl: string;
  title: string;
  /** Empty when there is none to be had. */
  cover: string;
  vertical: boolean;
}

const HOUR = 60 * 60;
const HOSTS: Record<VideoPlatform, string[]> = {
  youtube: ["youtube.com", "youtu.be"],
  tiktok: ["tiktok.com"],
  facebook: ["facebook.com", "fb.watch"],
};

function platformOf(url: URL): VideoPlatform | null {
  if (url.protocol !== "https:") return null;
  const match = Object.entries(HOSTS).find(([, hosts]) =>
    hosts.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    ),
  );
  return match ? (match[0] as VideoPlatform) : null;
}

// Covers from TikTok and Facebook come with addresses that stop working after
// a while, so what is found is only kept for an hour.
async function load(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
        "Accept-Language": "en",
      },
      next: { revalidate: HOUR },
      signal: AbortSignal.timeout(6000),
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

const decode = (text: string) =>
  text
    .replace(/&#x([\da-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const metaOf = (html: string, property: string) =>
  decode(
    html.match(
      new RegExp(`<meta property="${property}" content="([^"]*)"`),
    )?.[1] ?? "",
  );

const withoutTags = (text: string) =>
  text.replace(/#[^\s#]+/g, "").replace(/\s+/g, " ").trim();

async function youtube(url: URL): Promise<PlayableVideo | null> {
  const id =
    url.searchParams.get("v") ??
    url.pathname.match(/^\/(?:shorts\/|embed\/|live\/)?([\w-]{11})(?:\/|$)/)?.[1];
  if (!id || !/^[\w-]{11}$/.test(id)) return null;

  const page = `https://www.youtube.com/watch?v=${id}`;
  const largeCover = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  const [details, large] = await Promise.all([
    load(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(page)}`,
    ),
    load(largeCover),
  ]);
  const body = (await details?.json().catch(() => null)) as {
    title?: string;
  } | null;
  return {
    platform: "youtube",
    url: page,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
    title: body?.title ?? "",
    cover: large ? largeCover : `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
    vertical: url.pathname.startsWith("/shorts/"),
  };
}

interface TikTokItem {
  desc?: string;
  video?: { cover?: string };
}

function tiktokItem(html: string): TikTokItem | undefined {
  const json = html.match(
    /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/,
  )?.[1];
  try {
    return JSON.parse(json ?? "{}").__DEFAULT_SCOPE__?.["webapp.video-detail"]
      ?.itemInfo?.itemStruct;
  } catch {
    return undefined;
  }
}

async function tiktok(url: URL): Promise<PlayableVideo | null> {
  const res = await load(url.href);
  const html = (await res?.text().catch(() => "")) ?? "";
  // A shared link (vt.tiktok.com/…) only leads to the video's address.
  const id = `${url.href} ${res?.url ?? ""}`.match(/\/video\/(\d+)/)?.[1];
  if (!id) return null;

  const item = tiktokItem(html);
  return {
    platform: "tiktok",
    url: url.href,
    embedUrl: `https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0`,
    title: item?.desc ?? "",
    cover: item?.video?.cover ?? "",
    vertical: true,
  };
}

async function facebook(url: URL): Promise<PlayableVideo | null> {
  // A "watch" page doesn't give the title and cover; the same video's reel
  // address does.
  const watchId = url.searchParams.get("v");
  const res = await load(
    watchId && /^\d+$/.test(watchId)
      ? `https://www.facebook.com/reel/${watchId}/`
      : url.href,
  );
  const html = (await res?.text().catch(() => "")) ?? "";
  const isVideo = (href: string) =>
    /\/(?:reel|videos)\/(?:[^/]+\/)?\d+|\/watch\/?\?(?:.*&)?v=\d+/.test(href);
  // A shared link (/share/…, fb.watch/…) only leads to the video's address,
  // and the player needs that one.
  const page = [url.href, res?.url ?? "", metaOf(html, "og:url")].find(isVideo);
  if (!page) return null;

  return {
    platform: "facebook",
    url: page,
    embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(page)}&show_text=false&autoplay=true`,
    // "13K views · 62 reactions | The title | The page's name"
    title: metaOf(html, "og:title")
      .replace(/^[^|]*\b(?:views|reactions|comments|shares)\b[^|]*\|\s*/, "")
      .replace(/\s*\|[^|]*$/, ""),
    cover: metaOf(html, "og:image"),
    vertical: page.includes("/reel/"),
  };
}

const RESOLVERS = { youtube, tiktok, facebook };

/**
 * Turns a pasted link into a video that can be played. Null when the link
 * isn't a YouTube, TikTok or Facebook video. A title or cover that can't be
 * looked up is left empty: the video still plays.
 */
export async function resolveReviewVideo(
  video: ReviewVideo,
): Promise<PlayableVideo | null> {
  const link = video.url.trim();
  if (!URL.canParse(link)) return null;
  const url = new URL(link);
  const platform = platformOf(url);
  if (!platform) return null;
  const found = await RESOLVERS[platform](url);
  return (
    found && {
      ...found,
      title: video.title ?? withoutTags(found.title),
      cover: video.cover ?? found.cover,
      vertical: video.vertical ?? found.vertical,
    }
  );
}
