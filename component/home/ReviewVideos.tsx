"use client";

import type {
  PlayableVideo,
  VideoPlatform,
} from "@/app/utils/resolve-review-video";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { IconType } from "react-icons";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";

const PLATFORMS: Record<
  VideoPlatform,
  { name: string; Icon: IconType; badge: string; blank: string }
> = {
  youtube: {
    name: "YouTube",
    Icon: FaYoutube,
    badge: "bg-[#ff0000]",
    blank: "from-[#ff4e45] to-[#8f0000]",
  },
  tiktok: {
    name: "TikTok",
    Icon: FaTiktok,
    badge: "bg-black",
    blank: "from-[#2b2b2b] to-black",
  },
  facebook: {
    name: "Facebook",
    Icon: FaFacebookF,
    badge: "bg-[#1877f2]",
    blank: "from-[#4e9bff] to-[#0b4fae]",
  },
};

// Six fill the row on a desktop; past that it scrolls.
const PER_ROW = 6;
const ARROW_CLASS =
  "flex size-9 items-center justify-center rounded-full border border-(--color-border) bg-(--color-surface) p-0 text-(--color-dark) transition-colors hover:border-(--color-primary) hover:text-(--color-primary)";

function VideoCard({
  video,
  onPlay,
}: {
  video: PlayableVideo;
  onPlay: () => void;
}) {
  const { name, Icon, badge, blank } = PLATFORMS[video.platform];
  const [coverFailed, setCoverFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play ${name} video${video.title ? `: ${video.title}` : ""}`}
      className={`group relative block aspect-[9/16] w-[44%] shrink-0 snap-start overflow-hidden rounded-(--radius-xl) bg-linear-to-br p-0 text-start sm:w-48 lg:w-[calc((100%-5rem)/6)] ${blank}`}
    >
      {video.cover && !coverFailed && (
        <Image
          src={video.cover}
          alt=""
          fill
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setCoverFailed(true)}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
      <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
      <span
        className={`absolute start-2.5 top-2.5 flex size-8 items-center justify-center rounded-full text-white shadow-md ${badge}`}
      >
        <Icon aria-hidden="true" size={15} />
      </span>
      <span className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full bg-white/90 text-(--color-primary) shadow-lg transition-transform group-hover:scale-110">
        <Play aria-hidden="true" size={20} className="ms-0.5 fill-current" />
      </span>
      <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-xs leading-4 font-semibold whitespace-normal text-white sm:text-sm sm:leading-5">
        {video.title || `Watch on ${name}`}
      </span>
    </button>
  );
}

/**
 * The largest player that fits the window, in pixels. (Facebook's has to be
 * told its size, or it cuts off a video of any other shape.)
 */
function playerSize(vertical: boolean) {
  const ratio = vertical ? 9 / 16 : 16 / 9;
  const width = Math.floor(
    Math.min(
      window.innerWidth * 0.92,
      vertical ? 384 : 896,
      Math.max(window.innerHeight - 128, 180) * ratio,
    ),
  );
  return { width, height: Math.floor(width / ratio) };
}

function VideoDialog({
  video,
  onClose,
}: {
  video: PlayableVideo;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { name } = PLATFORMS[video.platform];
  // Only ever opened by a press, so there is a window to measure.
  const [size] = useState(() => playerSize(video.vertical));
  const src =
    video.platform === "facebook"
      ? `${video.embedUrl}&width=${size.width}&height=${size.height}`
      : video.embedUrl;

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      dialog?.close();
    };
  }, []);

  // The dialog itself is only pressed where the player isn't: the backdrop.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-label={video.title || `${name} video`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={closeOnBackdrop}
      style={{ width: size.width }}
      className="m-auto max-w-[96vw] bg-transparent p-0 backdrop:bg-black/80"
    >
      <div className="flex items-center justify-between gap-3 pb-2">
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-white underline-offset-4 hover:underline"
        >
          Watch on {name}
        </a>
        <button
          type="button"
          aria-label="Close video"
          onClick={onClose}
          className="flex size-9 items-center justify-center rounded-full bg-white p-0 text-black"
        >
          <X size={18} />
        </button>
      </div>
      <iframe
        src={src}
        title={video.title || `${name} video`}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className={`block w-full rounded-(--radius-lg) border-0 bg-black ${
          video.vertical ? "aspect-[9/16]" : "aspect-video"
        }`}
      />
    </dialog>
  );
}

/**
 * A row of review videos. Nothing of YouTube, TikTok or Facebook is loaded
 * except the covers until one is pressed, which keeps the homepage quick.
 */
export function ReviewVideos({ videos }: { videos: PlayableVideo[] }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState<PlayableVideo | null>(null);

  const step = (direction: 1 | -1) => {
    const row = rowRef.current;
    row?.scrollBy({ left: direction * row.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={rowRef}
        className="flex snap-x gap-3 overflow-x-auto [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {videos.map((video) => (
          <VideoCard
            key={video.embedUrl}
            video={video}
            onPlay={() => setPlaying(video)}
          />
        ))}
      </div>

      {videos.length > PER_ROW && (
        <div className="mt-4 hidden justify-center gap-2 lg:flex">
          <button
            type="button"
            aria-label="Previous videos"
            onClick={() => step(-1)}
            className={ARROW_CLASS}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="More videos"
            onClick={() => step(1)}
            className={ARROW_CLASS}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {playing && (
        <VideoDialog video={playing} onClose={() => setPlaying(null)} />
      )}
    </>
  );
}

export default ReviewVideos;
