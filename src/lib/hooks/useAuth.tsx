"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase/client";
import type { AppRole } from "@/lib/types/media";

interface AuthState {
  user: User | null;
  role: AppRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  /** Forces a fresh ID token fetch — call after an admin action that
   * changes this user's role/disabled state, since custom claims are
   * only baked into a *new* token. */
  refreshClaims: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

async function extractRole(user: User | null): Promise<AppRole | null> {
  if (!user) return null;
  const tokenResult = await user.getIdTokenResult();
  const claimRole = tokenResult.claims.role;
  if (
    claimRole === "admin" ||
    claimRole === "editor" ||
    claimRole === "viewer"
  ) {
    return claimRole;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      // No real Firebase project configured (e.g. local preview without
      // .env.local) — stay signed-out rather than throwing.
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setRole(await extractRole(nextUser));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function signIn(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function signOutUser() {
    await firebaseSignOut(auth);
  }

  async function refreshClaims() {
    if (!auth.currentUser) return;
    await auth.currentUser.getIdToken(true); // force refresh
    setRole(await extractRole(auth.currentUser));
  }

  return (
    <AuthContext.Provider
      value={{ user, role, loading, signIn, signOutUser, refreshClaims }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

export function isStaffRole(role: AppRole | null): boolean {
  return role === "admin" || role === "editor" || role === "viewer";
}

export function canEdit(role: AppRole | null): boolean {
  return role === "admin" || role === "editor";
}

export function isAdminRole(role: AppRole | null): boolean {
  return role === "admin";
}
