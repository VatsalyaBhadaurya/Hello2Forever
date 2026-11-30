import "server-only";
import {
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth, type DecodedIdToken } from "firebase-admin/auth";

/**
 * Server-side Firebase Admin, used to verify ID tokens before serving the
 * protected paper. Credentials come from server-only env vars (never NEXT_PUBLIC).
 * Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY
 * (from a service-account key) to enable the gate.
 */
const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

export const adminEnabled = Boolean(projectId && clientEmail && privateKey);

let app: App | undefined;

function getAdminApp(): App | null {
  if (!adminEnabled) return null;
  if (!app) {
    app = getApps().length
      ? getApp()
      : initializeApp({
          credential: cert({ projectId, clientEmail, privateKey }),
        });
  }
  return app;
}

function getAdminAuth(): Auth | null {
  const a = getAdminApp();
  return a ? getAuth(a) : null;
}

export async function verifyIdToken(
  token: string,
): Promise<DecodedIdToken | null> {
  const auth = getAdminAuth();
  if (!auth) return null;
  try {
    return await auth.verifyIdToken(token);
  } catch {
    return null;
  }
}
