"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import {
  getFirebaseAuth,
  getFirebaseDb,
  isFirebaseConfigured,
} from "@/lib/firebase/client";

export const ADMIN_EMAIL = "nexnikk@gmail.com";

export type UserRole = "admin" | "client" | null;

interface AuthContextValue {
  user: User | null;
  role: UserRole;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<UserRole>;
  signUp: (email: string, password: string, displayName: string) => Promise<UserRole>;
  signInWithGoogle: () => Promise<UserRole>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureUserProfile(user: User, displayName?: string): Promise<UserRole> {
  if (user.email?.toLowerCase() === ADMIN_EMAIL) {
    const db = getFirebaseDb();
    if (db && user.emailVerified) {
      try {
        await setDoc(
          doc(db, "users", user.uid),
          {
            role: "admin",
            displayName: displayName || user.displayName || "NexNikk Admin",
            email: user.email || ADMIN_EMAIL,
          },
          { merge: true }
        );
      } catch {
        // Ignore if rules/network prevent sync during initial verification
      }
    }
    return "admin";
  }

  const db = getFirebaseDb();
  if (!db) return "client";

  try {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return data.role === "admin" ? "admin" : "client";
    }

    await setDoc(ref, {
      role: "client",
      displayName: displayName || user.displayName || user.email?.split("@")[0] || "Client",
      email: user.email || "",
      createdAt: serverTimestamp(),
    });
  } catch {
    // Fallback to client role if Firestore database isn't initialized yet
  }
  return "client";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const r = await ensureUserProfile(u);
        setRole(r);
      } else {
        setRole(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const signIn = async (email: string, password: string): Promise<UserRole> => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Firebase is not configured yet.");
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const r = await ensureUserProfile(cred.user);
    setRole(r);
    return r;
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string
  ): Promise<UserRole> => {
    if (email.trim().toLowerCase() === ADMIN_EMAIL) {
      throw new Error("This email is reserved for the NexNikk Admin account.");
    }
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Firebase is not configured yet.");
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const r = await ensureUserProfile(cred.user, displayName);
    setRole(r);
    return r;
  };

  const signInWithGoogle = async (): Promise<UserRole> => {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error("Firebase is not configured yet.");
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    const r = await ensureUserProfile(cred.user);
    setRole(r);
    return r;
  };

  const signOut = async () => {
    const auth = getFirebaseAuth();
    if (auth) await firebaseSignOut(auth);
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        configured: isFirebaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
