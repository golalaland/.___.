import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { getAuth } from "firebase-admin/auth";
import { initializeApp, getApps } from "firebase-admin/app";
import { logger } from "firebase-functions";

if (!getApps().length) {
  initializeApp();
}

const DATABASE_ID = "red-room";

/**
 * Whenever an admin edits users/{uid} in Firestore (role change, disable
 * toggle), mirror `role` and `disabled` onto the user's Firebase Auth
 * custom claims. Storage security rules can only see the Auth token, not
 * Firestore, so this sync is what makes `hasStaffClaim()` in
 * storage.rules actually correct.
 *
 * The user must sign out/in (or force-refresh their ID token) to pick up
 * a changed claim — the client auth hook handles forcing a refresh after
 * calling admin endpoints that change role.
 */
export const onUserRoleChange = onDocumentWritten(
  { document: "users/{uid}", database: DATABASE_ID },
  async (event) => {
    const uid = event.params.uid;
    const after = event.data?.after.data();

    if (!after) {
      // Document deleted — strip staff claims entirely.
      await getAuth().setCustomUserClaims(uid, { role: null });
      logger.info(`Cleared custom claims for deleted user ${uid}`);
      return;
    }

    const role = after.disabled ? null : after.role ?? null;

    await getAuth().setCustomUserClaims(uid, { role });
    logger.info(`Synced role claim for ${uid}`, { role });
  },
);
