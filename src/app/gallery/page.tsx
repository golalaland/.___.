"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { GalleryToolbar, type SortMode } from "@/components/gallery/GalleryToolbar";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { MediaViewer } from "@/components/viewer/MediaViewer";
import { fetchPublishedMedia, searchMedia } from "@/lib/services/media";
import type { MediaCategory, MediaItem } from "@/lib/types/media";

export default function GalleryPage() {
  const [allItems, setAllItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<MediaCategory | "all">("all");
  const [sort, setSort] = useState<SortMode>("newest");
  const [search, setSearch] = useState("");
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchPublishedMedia()
      .then(setAllItems)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let items = allItems;
    if (category !== "all") items = items.filter((m) => m.category === category);
    items = searchMedia(items, search);

    if (sort === "featured") {
      items = [...items].sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (sort === "random") {
      items = [...items].sort(() => Math.random() - 0.5);
    } else {
      items = [...items].sort(
        (a, b) => b.createdAt.toMillis() - a.createdAt.toMillis(),
      );
    }
    return items;
  }, [allItems, category, search, sort]);

  return (
    <main className="mx-auto min-h-svh max-w-[1600px] px-4 pb-24 pt-6 sm:px-6 lg:px-10">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl text-white sm:text-4xl">
            The Collection
          </h1>
          <p className="mt-1 text-sm text-rr-muted">
            {loading ? "Loading works…" : `${filtered.length} works`}
          </p>
        </div>
      </header>

      <GalleryToolbar
        activeCategory={category}
        onCategoryChange={setCategory}
        sort={sort}
        onSortChange={setSort}
        search={search}
        onSearchChange={setSearch}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-sm bg-rr-panel"
            />
          ))}
        </div>
      ) : (
        <GalleryGrid items={filtered} onOpen={(item) => setViewerIndex(filtered.indexOf(item))} />
      )}

      <AnimatePresence>
        {viewerIndex !== null && (
          <MediaViewer
            items={filtered}
            activeIndex={viewerIndex}
            onClose={() => setViewerIndex(null)}
            onNavigate={setViewerIndex}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
