"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play, Eye, Heart } from "lucide-react";
import type { MediaItem } from "@/lib/types/media";
import { cn } from "@/lib/utils/cn";

interface GalleryCardProps {
  item: MediaItem;
  onOpen: (item: MediaItem) => void;
  /** Spans more grid rows for a magazine, non-uniform layout. */
  span?: "sm" | "md" | "lg";
}

const SPAN_CLASSES: Record<NonNullable<GalleryCardProps["span"]>, string> = {
  sm: "row-span-[24]",
  md: "row-span-[32]",
  lg: "row-span-[42]",
};

export function GalleryCard({ item, onOpen, span = "md" }: GalleryCardProps) {
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const previewUrl =
    item.type === "photo"
      ? item.asset?.thumbnailUrl ?? item.asset?.optimizedUrl
      : item.externalSource?.thumbnailUrl ?? item.asset?.posterUrl;

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(item)}
      className={cn(
        "group relative w-full overflow-hidden rounded-sm bg-rr-panel text-left rr-focus",
        SPAN_CLASSES[span],
      )}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {previewUrl && (
        <Image
          src={previewUrl}
          alt={item.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className={cn(
            "object-cover transition-all duration-700 ease-out",
            "group-hover:scale-[1.06]",
            loaded ? "opacity-100 blur-0" : "opacity-0 blur-md",
          )}
          onLoad={() => setLoaded(true)}
        />
      )}

      {/* Darkening + red-tint gradient scrim for legibility and mood */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90" />
      <div className="absolute inset-0 bg-rr-accent/0 transition-colors duration-500 group-hover:bg-rr-accent/[0.06]" />

      {item.type === "video" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full rr-glass opacity-90 transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
          </div>
        </div>
      )}

      {/* Caption overlay — glassmorphism, slides up on hover */}
      <div className="absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-all duration-400 ease-out group-hover:translate-y-0 group-hover:opacity-100 sm:p-5">
        <p className="font-display text-lg font-medium tracking-wide text-white sm:text-xl">
          {item.title}
        </p>
        <div className="mt-1 flex items-center gap-3 text-xs text-rr-muted">
          <span className="uppercase tracking-[0.15em]">{item.category.replace("-", " ")}</span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" /> {item.stats.views}
          </span>
          <span className="flex items-center gap-1">
            <Heart className="h-3 w-3" /> {item.stats.likes}
          </span>
        </div>
      </div>

      {/* Always-visible minimal title for accessibility / no-hover state */}
      <div className="absolute inset-x-0 bottom-0 p-4 opacity-100 transition-opacity duration-300 group-hover:opacity-0 sm:p-5">
        <p className="font-display text-base font-medium text-white/90 sm:text-lg">
          {item.title}
        </p>
      </div>
    </motion.button>
  );
}
