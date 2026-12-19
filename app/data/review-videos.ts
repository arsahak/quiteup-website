/**
 * The videos in the homepage's "Recent Reviews". To add one, paste its link at
 * the top of REVIEW_VIDEOS (the first is shown first):
 *
 *   { url: "https://www.youtube.com/shorts/..." },
 *   { url: "https://www.tiktok.com/@quiteup/video/..." },
 *   { url: "https://www.facebook.com/reel/..." },
 *
 * The links the apps' Share buttons give work too. The video must be public.
 * Its title and cover picture are looked up from the link; to use others, fill
 * in `title` and `cover`.
 */
export interface ReviewVideo {
  url: string;
  title?: string;
  /** A picture from /public ("/assets/...") or a full address. */
  cover?: string;
  /**
   * Whether the video is upright. Worked out from the link, so it is only
   * needed for an upright video on Facebook that isn't a reel.
   */
  vertical?: boolean;
}

export const REVIEW_VIDEOS: ReviewVideo[] = [];

/**
 * Other people's public videos, only there to show the design while
 * developing. They aren't QuiteUp's reviews, so customers must never see them:
 * RecentReviews uses them in `npm run dev` alone, and only while REVIEW_VIDEOS
 * is empty.
 */
export const SAMPLE_REVIEW_VIDEOS: ReviewVideo[] = [
  { url: "https://www.youtube.com/shorts/hPeJfJxBRv0" },
  { url: "https://www.tiktok.com/@doctoryoun/video/7385993452942658846" },
  { url: "https://www.facebook.com/simplyskinph/videos/2251084611838113/" },
  { url: "https://www.youtube.com/watch?v=WT8-1RMBeQw" },
  { url: "https://www.tiktok.com/@nurzatiman/video/7320959221099482370" },
  { url: "https://www.facebook.com/kangelbeb26/videos/311278250002525/" },
];
