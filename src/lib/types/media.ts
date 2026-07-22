import { Timestamp } from "firebase/firestore";

/** The two fundamental media kinds RED ROOM handles. */
export type MediaType = "photo" | "video";

/** Orientation drives layout sizing in the staggered gallery grid. */
export type Orientation = "landscape" | "portrait" | "square";

/** Where a video file actually lives. */
export type VideoSourceType = "upload" | "external";

/** Supported external video providers for pasted links. */
export type ExternalProvider = "youtube" | "vimeo" | "mux" | "direct";

/** Editorial buckets used for the gallery's category filter. */
export type MediaCategory =
  | "editorial"
  | "portraits"
  | "studio"
  | "collections"
  | "films"
  | "behind-the-scenes";

/** Publication lifecycle state, independent of visibility. */
export type MediaStatus = "draft" | "scheduled" | "published" | "archived";

/** Who can see a published item. */
export type Visibility = "public" | "unlisted" | "private";

export interface Dimensions {
  width: number;
  height: number;
}

export interface CameraMetadata {
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
  colorTheme?: string;
  shotDate?: Timestamp | null;
  location?: string;
}

export interface MediaAsset {
  /** Original, full-quality file. Never rewritten after upload. */
  originalUrl: string;
  originalPath: string; // Storage path, for admin/cleanup operations
  originalSizeBytes: number;
  /** Optimized web delivery copy (WebP for photos, same container for video). */
  optimizedUrl?: string;
  optimizedPath?: string;
  /** Small preview used in gallery grid cards. */
  thumbnailUrl?: string;
  thumbnailPath?: string;
  /** Video-only: static poster frame shown before playback. */
  posterUrl?: string;
  posterPath?: string;
  dimensions: Dimensions;
  mimeType: string;
  durationSeconds?: number; // video only
}

export interface ExternalVideoSource {
  provider: ExternalProvider;
  url: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
}

export interface MediaStats {
  views: number;
  likes: number;
  downloads: number;
}

/**
 * A single gallery item — the core Firestore document shape.
 * Collection: media
 */
export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  slug: string;
  description?: string;
  tags: string[];
  category: MediaCategory;
  collectionIds: string[]; // references to /collections docs
  orientation: Orientation;

  status: MediaStatus;
  visibility: Visibility;
  featured: boolean;
  publishAt?: Timestamp | null; // used when status === "scheduled"

  videoSourceType?: VideoSourceType; // required when type === "video"
  asset?: MediaAsset; // present for photos and type==="video" with videoSourceType==="upload"
  externalSource?: ExternalVideoSource; // present when videoSourceType==="external"

  camera: CameraMetadata;
  stats: MediaStats;
  downloadEnabled: boolean;

  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string; // uid of admin/editor who uploaded it
}

/** Collection: collections */
export interface MediaCollection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  coverMediaId?: string;
  itemCount: number;
  visibility: Visibility;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Collection: tags (denormalized for autocomplete + counts) */
export interface TagDoc {
  id: string; // the tag string itself, lowercased/slugified
  label: string;
  count: number;
}

export type AppRole = "admin" | "editor" | "viewer";

/**
 * Collection: users (admin-managed accounts, mirrors Firebase Auth uid).
 * `id` is always equal to `uid` — the doc id IS the Firebase Auth uid —
 * but both are kept so this type satisfies the shared { id: string }
 * converter constraint used across all collections.
 */
export interface AppUser {
  id: string; // == uid
  uid: string;
  email: string;
  displayName?: string;
  role: AppRole;
  createdAt: Timestamp;
  lastLoginAt?: Timestamp;
  disabled: boolean;
}

export type GalleryAccessMode = "public" | "password" | "invite-only";

/**
 * Collection: settings, doc id "site" — PUBLIC document.
 * Never place secrets here; it is readable by anyone, signed in or not,
 * because the public site needs it to render (logo, SEO, theme, access
 * mode banner). Secrets live in settings/private below instead.
 */
export interface SiteSettings {
  siteName: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  faviconUrl?: string;
  seo: {
    title: string;
    description: string;
    ogImageUrl?: string;
  };
  social: Record<string, string>;
  footerText?: string;
  accessMode: GalleryAccessMode;
  maintenanceMode: boolean;
  themeOverrides?: Partial<{
    accent: string;
    glow: string;
    background: string;
  }>;
  customCss?: string;
  updatedAt: Timestamp;
}

/**
 * Collection: settings, doc id "private" — ADMIN-ONLY document.
 * Firestore rules cannot redact individual fields within a document, so
 * anything secret must live in a document that is never granted public
 * read access at all, rather than relying on the client to omit fields.
 */
export interface PrivateSiteSettings {
  passwordHash?: string; // bcrypt hash, only used when accessMode === "password"
  updatedAt: Timestamp;
}

/** Collection: inviteCodes — used for invite-only access mode */
export interface InviteCode {
  id: string;
  code: string;
  label?: string; // e.g. "Vogue Italia team"
  createdBy: string;
  maxUses: number;
  usedCount: number;
  expiresAt?: Timestamp | null;
  revoked: boolean;
  createdAt: Timestamp;
}

/** Collection: auditLogs */
export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string; // e.g. "media.publish", "media.delete", "settings.update"
  targetType: string; // "media" | "collection" | "user" | "settings" | ...
  targetId?: string;
  metadata?: Record<string, unknown>;
  createdAt: Timestamp;
}

/** Collection: analyticsEvents — raw events, aggregated by Cloud Functions */
export interface AnalyticsEvent {
  id: string;
  type: "view" | "like" | "download" | "session_start";
  mediaId?: string;
  sessionId: string;
  visitorHash?: string; // hashed, non-identifying visitor key
  referrer?: string;
  createdAt: Timestamp;
}

/**
 * Collection: analyticsDaily — aggregated rollups, doc id = YYYY-MM-DD.
 * `id` mirrors `date` for the same reason as AppUser.id above.
 */
export interface AnalyticsDailyRollup {
  id: string; // == date, e.g. "2026-07-23"
  date: string;
  totalViews: number;
  uniqueVisitors: number;
  watchTimeSeconds: number;
  topMediaIds: string[];
  storageUsedBytes: number;
  trafficSources: Record<string, number>;
}
