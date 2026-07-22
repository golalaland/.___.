/**
 * Seeds the `red-room` Firestore database with sample content so the
 * gallery, viewer, and admin dashboard have something real to render
 * during development. Uses picsum.photos placeholders tinted toward the
 * palette conceptually (actual tinting happens via CSS overlay in the
 * UI, not the source image) — swap for real photography before launch.
 *
 * Run with:  npx tsx scripts/seed.ts
 * Requires FIREBASE_SERVICE_ACCOUNT_JSON in your environment (see
 * src/lib/firebase/admin.ts).
 */
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import type {
  MediaCategory,
  Orientation,
  MediaType,
} from "@/lib/types/media";

interface SeedItem {
  title: string;
  category: MediaCategory;
  type: MediaType;
  orientation: Orientation;
  tags: string[];
  seedImg: number; // picsum seed id
  width: number;
  height: number;
  featured?: boolean;
  externalVideoUrl?: string;
}

const SEED_ITEMS: SeedItem[] = [
  {
    title: "Crimson Silhouette",
    category: "editorial",
    type: "photo",
    orientation: "portrait",
    tags: ["editorial", "neon", "studio"],
    seedImg: 101,
    width: 1200,
    height: 1600,
    featured: true,
  },
  {
    title: "After Hours",
    category: "portraits",
    type: "photo",
    orientation: "portrait",
    tags: ["portrait", "mood", "red"],
    seedImg: 202,
    width: 1400,
    height: 1750,
  },
  {
    title: "Vantage",
    category: "studio",
    type: "photo",
    orientation: "landscape",
    tags: ["studio", "minimal"],
    seedImg: 303,
    width: 1920,
    height: 1280,
    featured: true,
  },
  {
    title: "Reverie No. 3",
    category: "collections",
    type: "photo",
    orientation: "square",
    tags: ["conceptual", "collection"],
    seedImg: 404,
    width: 1500,
    height: 1500,
  },
  {
    title: "Nocturne",
    category: "films",
    type: "video",
    orientation: "landscape",
    tags: ["film", "cinematic"],
    seedImg: 505,
    width: 1920,
    height: 1080,
    featured: true,
    externalVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    title: "Behind the Lens: Vantage",
    category: "behind-the-scenes",
    type: "video",
    orientation: "landscape",
    tags: ["bts", "process"],
    seedImg: 606,
    width: 1920,
    height: 1080,
    externalVideoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  },
  {
    title: "Glass & Shadow",
    category: "editorial",
    type: "photo",
    orientation: "portrait",
    tags: ["editorial", "shadow"],
    seedImg: 707,
    width: 1200,
    height: 1600,
  },
  {
    title: "Still Life, Red",
    category: "studio",
    type: "photo",
    orientation: "square",
    tags: ["still-life", "studio"],
    seedImg: 808,
    width: 1400,
    height: 1400,
  },
  {
    title: "Untitled Portrait II",
    category: "portraits",
    type: "photo",
    orientation: "portrait",
    tags: ["portrait", "fine-art"],
    seedImg: 909,
    width: 1300,
    height: 1700,
  },
  {
    title: "Corridor",
    category: "editorial",
    type: "photo",
    orientation: "landscape",
    tags: ["editorial", "architecture"],
    seedImg: 111,
    width: 1920,
    height: 1280,
  },
  {
    title: "Velvet Frame",
    category: "collections",
    type: "photo",
    orientation: "portrait",
    tags: ["collection", "texture"],
    seedImg: 212,
    width: 1200,
    height: 1600,
  },
  {
    title: "Rehearsal",
    category: "behind-the-scenes",
    type: "photo",
    orientation: "landscape",
    tags: ["bts", "candid"],
    seedImg: 313,
    width: 1920,
    height: 1280,
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function seed() {
  console.log("Seeding RED ROOM sample data...");

  const batch = adminDb.batch();
  const mediaCol = adminDb.collection("media");
  const tagCounts = new Map<string, number>();

  for (const item of SEED_ITEMS) {
    const ref = mediaCol.doc();
    const imgUrl = `https://picsum.photos/seed/redroom${item.seedImg}/${item.width}/${item.height}`;

    const base = {
      type: item.type,
      title: item.title,
      slug: slugify(item.title),
      description:
        "Shot under deep red neon lighting as part of an ongoing series exploring shadow, form, and color.",
      tags: item.tags,
      category: item.category,
      collectionIds: [],
      orientation: item.orientation,
      status: "published",
      visibility: "public",
      featured: !!item.featured,
      publishAt: null,
      camera: {
        camera: "Sony A7S III",
        lens: "50mm f/1.2",
        colorTheme: "Deep Red / Neon",
      },
      stats: { views: Math.floor(Math.random() * 500), likes: 0, downloads: 0 },
      downloadEnabled: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      createdBy: "seed-script",
    };

    if (item.type === "video" && item.externalVideoUrl) {
      batch.set(ref, {
        ...base,
        videoSourceType: "external",
        externalSource: {
          provider: "youtube",
          url: item.externalVideoUrl,
          thumbnailUrl: imgUrl,
        },
      });
    } else {
      batch.set(ref, {
        ...base,
        asset: {
          originalUrl: imgUrl,
          originalPath: "",
          originalSizeBytes: 0,
          optimizedUrl: imgUrl,
          thumbnailUrl: `https://picsum.photos/seed/redroom${item.seedImg}/600/${Math.round(
            (600 / item.width) * item.height,
          )}`,
          dimensions: { width: item.width, height: item.height },
          mimeType: "image/jpeg",
        },
      });
    }

    item.tags.forEach((t) =>
      tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1),
    );
  }

  for (const [tag, count] of tagCounts) {
    const ref = adminDb.collection("tags").doc(slugify(tag));
    batch.set(ref, { label: tag, count }, { merge: true });
  }

  const siteRef = adminDb.collection("settings").doc("site");
  batch.set(
    siteRef,
    {
      siteName: "RED ROOM",
      tagline: "Private Collection",
      description:
        "A private luxury digital gallery of cinematic photography and film shot under deep red neon lighting.",
      seo: {
        title: "RED ROOM — Private Collection",
        description: "A private luxury digital gallery.",
      },
      social: {},
      accessMode: "public",
      maintenanceMode: false,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  await batch.commit();
  console.log(`Seeded ${SEED_ITEMS.length} media items, ${tagCounts.size} tags, and site settings.`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
