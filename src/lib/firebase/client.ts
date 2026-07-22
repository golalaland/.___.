"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

/**
 * RED ROOM lives inside the shared `dettyverse` Firebase project, but uses
 * its own named Firestore database ("red-room") so its data is fully
 * isolated from other DettyVerse products in the same project.
 *
 * All values are read from NEXT_PUBLIC_* env vars — see .env.local.example.
 *
 * The placeholder fallback below exists ONLY so `next build` can
 * statically prerender pages that transitively import this module (e.g.
 * via <AuthProvider> in the root layout) without real credentials
 * present. It intentionally uses an invalid-looking key so it's obvious
 * if it's ever accidentally used at runtime — any real Firebase call
 * (sign-in, Firestore read) will fail loudly rather than silently
 * succeeding against the wrong project.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "build-placeholder-key",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "build-placeholder.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "build-placeholder",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "build-placeholder-app-id",
};

export const isFirebaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
);

const RED_ROOM_DATABASE_ID =
  process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || "red-room";

function createFirebaseApp(): FirebaseApp {
  if (getApps().length) return getApp();
  return initializeApp(firebaseConfig);
}

export const app = createFirebaseApp();
export const auth: Auth = getAuth(app);

// The second argument to getFirestore selects the *named* database.
// This is what keeps RED ROOM's data separate from other DettyVerse apps
// that share the same underlying Firebase project.
export const db: Firestore = getFirestore(app, RED_ROOM_DATABASE_ID);

export const storage: FirebaseStorage = getStorage(app);

export { RED_ROOM_DATABASE_ID };
