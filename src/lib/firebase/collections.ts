import {
  collection,
  doc,
  type CollectionReference,
  type DocumentData,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
  type SnapshotOptions,
} from "firebase/firestore";
import { db } from "./client";
import type {
  MediaItem,
  MediaCollection,
  TagDoc,
  AppUser,
  SiteSettings,
  PrivateSiteSettings,
  InviteCode,
  AuditLogEntry,
  AnalyticsEvent,
  AnalyticsDailyRollup,
} from "@/lib/types/media";

/**
 * Generic converter factory. Firestore stores plain objects; this just
 * keeps `id` in sync with the document id on read, and strips it on write
 * (since it's redundant with the doc path).
 */
function makeConverter<T extends { id: string }>(): FirestoreDataConverter<T> {
  return {
    toFirestore(value: T): DocumentData {
      const { id: _id, ...rest } = value;
      return rest;
    },
    fromFirestore(
      snapshot: QueryDocumentSnapshot,
      options: SnapshotOptions,
    ): T {
      const data = snapshot.data(options);
      return { ...(data as T), id: snapshot.id };
    },
  };
}

export const COLLECTIONS = {
  media: "media",
  collections: "collections",
  tags: "tags",
  users: "users",
  inviteCodes: "inviteCodes",
  auditLogs: "auditLogs",
  analyticsEvents: "analyticsEvents",
  analyticsDaily: "analyticsDaily",
  settings: "settings",
} as const;

export const mediaCol = collection(db, COLLECTIONS.media).withConverter(
  makeConverter<MediaItem>(),
) as CollectionReference<MediaItem>;

export const collectionsCol = collection(
  db,
  COLLECTIONS.collections,
).withConverter(
  makeConverter<MediaCollection>(),
) as CollectionReference<MediaCollection>;

export const tagsCol = collection(db, COLLECTIONS.tags).withConverter(
  makeConverter<TagDoc>(),
) as CollectionReference<TagDoc>;

export const usersCol = collection(db, COLLECTIONS.users).withConverter(
  makeConverter<AppUser>(),
) as CollectionReference<AppUser>;

export const inviteCodesCol = collection(
  db,
  COLLECTIONS.inviteCodes,
).withConverter(
  makeConverter<InviteCode>(),
) as CollectionReference<InviteCode>;

export const auditLogsCol = collection(
  db,
  COLLECTIONS.auditLogs,
).withConverter(
  makeConverter<AuditLogEntry>(),
) as CollectionReference<AuditLogEntry>;

export const analyticsEventsCol = collection(
  db,
  COLLECTIONS.analyticsEvents,
).withConverter(
  makeConverter<AnalyticsEvent>(),
) as CollectionReference<AnalyticsEvent>;

export const analyticsDailyCol = collection(
  db,
  COLLECTIONS.analyticsDaily,
).withConverter(
  makeConverter<AnalyticsDailyRollup>(),
) as CollectionReference<AnalyticsDailyRollup>;

/**
 * Public settings doc: settings/site — readable by anyone, no secrets.
 */
export function siteSettingsDoc() {
  return doc(db, COLLECTIONS.settings, "site").withConverter(
    makeConverter<SiteSettings & { id: string }>(),
  );
}

/**
 * Private settings doc: settings/private — admin-only, holds the
 * password-mode hash. Never fetch this from a component that renders to
 * anonymous visitors.
 */
export function privateSiteSettingsDoc() {
  return doc(db, COLLECTIONS.settings, "private").withConverter(
    makeConverter<PrivateSiteSettings & { id: string }>(),
  );
}
