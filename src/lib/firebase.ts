import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";

/**
 * Firebase client config is read from NEXT_PUBLIC_* env vars.
 * Copy .env.local.example to .env.local and fill in your project's values.
 * Until then, `firebaseEnabled` is false and the UI degrades gracefully
 * (the auth button explains that login is not yet configured).
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const firebaseEnabled = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId,
);

let app: FirebaseApp | undefined;
let authInstance: Auth | undefined;

export function getFirebaseAuth(): Auth | null {
  if (!firebaseEnabled) return null;
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  if (!authInstance) authInstance = getAuth(app);
  return authInstance;
}

export const googleProvider = new GoogleAuthProvider();

/**
 * Initialize Firebase Analytics in the browser only, and only when supported
 * (not during SSR, not without a measurementId). Safe to call on every mount.
 */
export async function initAnalytics(): Promise<void> {
  if (typeof window === "undefined") return;
  if (!firebaseEnabled || !firebaseConfig.measurementId) return;
  try {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    if (await isSupported()) {
      if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
      getAnalytics(app);
    }
  } catch {
    /* analytics is best-effort; ignore failures */
  }
}
