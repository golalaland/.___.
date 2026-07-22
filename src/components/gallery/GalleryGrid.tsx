"use client";

import type { MediaItem } from "@/lib/types/media";
import { GalleryCard } from "./GalleryCard";

interface GalleryGridProps {
  items: MediaItem[];
  onOpen: (item: MediaItem) => void;
}

/**
 * Deterministic span assignment based on orientation + position, so the
 * layout is staggered/magazine-like but stable across re-renders (no
 * layout shift from random values). Portrait items run taller, landscape
 * items run shorter/wider effectively via the row-span height, square
 * items alternate to break up rhythm.
 */
function spanFor(item: MediaItem, index: number): "sm" | "md" | "lg" {
  if (item.featured) return "lg";
  if (item.orientation === "portrait") return index % 3 === 0 ? "lg" : "md";
  if (item.orientation === "landscape") return "sm";
  return index % 2 === 0 ? "md" : "sm";
}

export function GalleryGrid({ items, onOpen }: GalleryGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
        <p className="font-display text-2xl text-white/70">Nothing here yet</p>
        <p className="max-w-sm text-sm text-rr-muted">
          No works match the current filters. Try a different category or
          clear your search.
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid auto-rows-[10px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6"
      role="list"
    >
      {items.map((item, i) => (
        <div role="listitem" key={item.id} className="contents">
          <GalleryCard item={item} onOpen={onOpen} span={spanFor(item, i)} />
        </div>
      ))}
    </div>
  );
}
