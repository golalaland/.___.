import "server-only";
import {
  initializeApp,
  getApps,
  getApp,
  cert,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";

const RED_ROOM_DATABASE_ID =
  process.env.FIREBASE_DATABASE_ID || "red-room";

function createAdminApp(): App {
  if (getApps().length) return getApp();

  // In production (Vercel, Cloud Run, etc.) prefer a service account JSON
  // stored as a single env var. Locally you can also use
  // GOOGLE_APPLICATION_CREDENTIALS pointing at a key file, in which case
  // `cert()` isn't needed at all — comment the credential block out.
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!serviceAccountJson) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON is not set. Generate a service account " +
        "key from Firebase Console > Project Settings > Service Accounts, " +
        "and set its JSON (as a single-line string) in your environment.",
    );
  }

  const serviceAccount = JSON.parse(serviceAccountJson);

  return initializeApp({
    credential: cert(serviceAccount),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

const adminApp = createAdminApp();

export const adminAuth: Auth = getAuth(adminApp);
export const adminDb: Firestore = getFirestore(adminApp, RED_ROOM_DATABASE_ID);
export const adminStorage: Storage = getStorage(adminApp);
