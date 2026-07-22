import {
  getDocs,
  query,
  where,
  orderBy,
  limit as fsLimit,
  type QueryConstraint,
} from "firebase/firestore";
import { mediaCol } from "@/lib/firebase/collections";
import { MOCK_MEDIA } from "@/lib/mock/media";
import type { MediaCategory, MediaItem } from "@/lib/types/media";

/**
 * Flip to false once you've run scripts/seed.ts against your real
 * Firebase project and want the gallery reading live data instead of the
 * bundled mock set. Kept as an explicit flag (rather than an env check)
 * so it's impossible to accidentally ship pointed at mock data.
 */
export const USE_MOCK_DATA = true;

export interface FetchMediaOptions {
  category?: MediaCategory;
  tag?: string;
  featuredOnly?: boolean;
  max?: number;
}

export async function fetchPublishedMedia(
  opts: FetchMediaOptions = {},
): Promise<MediaItem[]> {
  if (USE_MOCK_DATA) {
    let items = MOCK_MEDIA.filter(
      (m) => m.status === "published" && m.visibility === "public",
    );
    if (opts.category) items = items.filter((m) => m.category === opts.category);
    if (opts.tag) items = items.filter((m) => m.tags.includes(opts.tag!));
    if (opts.featuredOnly) items = items.filter((m) => m.featured);
    if (opts.max) items = items.slice(0, opts.max);
    return items;
  }

  const constraints: QueryConstraint[] = [
    where("status", "==", "published"),
    where("visibility", "==", "public"),
  ];
  if (opts.category) constraints.push(where("category", "==", opts.category));
  if (opts.tag) constraints.push(where("tags", "array-contains", opts.tag));
  if (opts.featuredOnly) constraints.push(where("featured", "==", true));
  constraints.push(orderBy("createdAt", "desc"));
  if (opts.max) constraints.push(fsLimit(opts.max));

  const snap = await getDocs(query(mediaCol, ...constraints));
  return snap.docs.map((d) => d.data());
}

export async function fetchMediaBySlug(
  slug: string,
): Promise<MediaItem | null> {
  if (USE_MOCK_DATA) {
    return MOCK_MEDIA.find((m) => m.slug === slug) ?? null;
  }
  const snap = await getDocs(query(mediaCol, where("slug", "==", slug), fsLimit(1)));
  return snap.empty ? null : snap.docs[0].data();
}

export function searchMedia(items: MediaItem[], queryStr: string): MediaItem[] {
  const q = queryStr.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (m) =>
      m.title.toLowerCase().includes(q) ||
      m.description?.toLowerCase().includes(q) ||
      m.tags.some((t) => t.toLowerCase().includes(q)) ||
      m.category.toLowerCase().includes(q),
  );
}
