/**
 * Single source of truth for Storage paths. Keep in lockstep with
 * storage.rules — if you change the folder shape here, update the rules
 * match patterns too.
 */

export type StorageVariant = "originals" | "optimized" | "thumbnails" | "posters";

interface PathParts {
  year: number;
  month: number; // 1-12
  variant: StorageVariant;
  mediaId: string;
  extension: string; // without leading dot, e.g. "webp"
}

export function buildMediaStoragePath({
  year,
  month,
  variant,
  mediaId,
  extension,
}: PathParts): string {
  const paddedMonth = String(month).padStart(2, "0");
  return `media/${year}/${paddedMonth}/${variant}/${mediaId}.${extension}`;
}

export function pathPartsForNow(): { year: number; month: number } {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function extensionFromMimeType(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
    "video/x-matroska": "mkv",
  };
  return map[mimeType] ?? mimeType.split("/")[1] ?? "bin";
}
