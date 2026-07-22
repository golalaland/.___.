"use client";

import { useRef, useState } from "react";
import type { MediaItem } from "@/lib/types/media";

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/,
  );
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=0&rel=0` : null;
}

function getVimeoEmbedUrl(url: string): string | null {
  const match = url.match(/vimeo\.com\/(\d+)/);
  return match ? `https://player.vimeo.com/video/${match[1]}` : null;
}

interface VideoPlayerProps {
  item: MediaItem;
  /** Muted autoplay loop, used for gallery card hover previews. */
  previewMode?: boolean;
}

export function VideoPlayer({ item, previewMode = false }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackRate, setPlaybackRate] = useState(1);

  if (item.videoSourceType === "external" && item.externalSource) {
    const { provider, url, embedUrl } = item.externalSource;

    let src = embedUrl ?? null;
    if (!src && provider === "youtube") src = getYouTubeEmbedUrl(url);
    if (!src && provider === "vimeo") src = getVimeoEmbedUrl(url);

    if (provider === "direct" || (!src && (provider === "mux" || !src))) {
      // Direct file URL or Mux HLS link with no oEmbed wrapper — play natively.
      return (
        <video
          ref={videoRef}
          src={url}
          controls={!previewMode}
          autoPlay={previewMode}
          muted={previewMode}
          loop={previewMode}
          playsInline
          poster={item.externalSource.thumbnailUrl}
          className="h-full w-full object-contain"
        />
      );
    }

    if (!src) {
      return (
        <div className="flex h-full w-full items-center justify-center text-sm text-rr-muted">
          Unable to load this video source.
        </div>
      );
    }

    return (
      <iframe
        src={src}
        title={item.title}
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        className="aspect-video h-full w-full"
      />
    );
  }

  // Uploaded file
  const asset = item.asset;
  if (!asset) return null;

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        src={asset.optimizedUrl ?? asset.originalUrl}
        poster={asset.posterUrl}
        controls={!previewMode}
        autoPlay={previewMode}
        muted={previewMode}
        loop={previewMode}
        playsInline
        className="h-full w-full object-contain"
      />
      {!previewMode && (
        <div className="absolute bottom-3 right-3 flex gap-1 rounded-full rr-glass px-2 py-1 text-[10px] text-white/80">
          {[0.5, 1, 1.5, 2].map((rate) => (
            <button
              key={rate}
              onClick={() => {
                if (videoRef.current) videoRef.current.playbackRate = rate;
                setPlaybackRate(rate);
              }}
              className={
                playbackRate === rate ? "text-rr-accent" : "hover:text-white"
              }
            >
              {rate}x
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
