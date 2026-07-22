"use client";

import { Search } from "lucide-react";
import type { MediaCategory } from "@/lib/types/media";
import { cn } from "@/lib/utils/cn";

export type SortMode = "newest" | "featured" | "random";

const CATEGORIES: { value: MediaCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "editorial", label: "Editorial" },
  { value: "portraits", label: "Portraits" },
  { value: "studio", label: "Studio" },
  { value: "collections", label: "Collections" },
  { value: "films", label: "Films" },
  { value: "behind-the-scenes", label: "Behind the Scenes" },
];

const SORTS: { value: SortMode; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "featured", label: "Favorites" },
  { value: "random", label: "Random" },
];

interface GalleryToolbarProps {
  activeCategory: MediaCategory | "all";
  onCategoryChange: (c: MediaCategory | "all") => void;
  sort: SortMode;
  onSortChange: (s: SortMode) => void;
  search: string;
  onSearchChange: (s: string) => void;
}

export function GalleryToolbar({
  activeCategory,
  onCategoryChange,
  sort,
  onSortChange,
  search,
  onSearchChange,
}: GalleryToolbarProps) {
  return (
    <div className="sticky top-0 z-30 -mx-4 mb-8 border-b border-rr-border bg-rr-bg/90 px-4 py-4 backdrop-blur-md sm:mx-0 sm:rounded-sm sm:border sm:px-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-x-1 gap-y-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => onCategoryChange(c.value)}
              className={cn(
                "rr-focus rounded-full px-3.5 py-1.5 text-xs uppercase tracking-[0.12em] transition-colors duration-300",
                activeCategory === c.value
                  ? "bg-rr-accent text-white"
                  : "text-rr-muted hover:text-white",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-rr-muted" />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search the collection"
              className="rr-focus w-full rounded-full border border-rr-border bg-rr-panel py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-rr-muted sm:w-56"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortMode)}
            className="rr-focus rounded-full border border-rr-border bg-rr-panel px-3 py-1.5 text-xs uppercase tracking-[0.1em] text-rr-muted"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
