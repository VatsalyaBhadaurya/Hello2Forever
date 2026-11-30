import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Verify Firebase ID tokens on the server WITHOUT firebase-admin.
 *
 * firebase-admin pulls in a CommonJS dependency (jwks-rsa) that `require()`s the
 * ESM-only `jose`, which crashes on Vercel's Node runtime (ERR_REQUIRE_ESM).
 * We verify directly against Google's public keys instead — this needs only the
 * (public) project id, no service-account secret.
 */
const projectId =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

export const verificationEnabled = Boolean(projectId);

// Google's public keys for Firebase ID tokens (JWKS form; cached by jose).
const JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

export type Viewer = { uid: string; email?: string };

export async function verifyIdToken(token: string): Promise<Viewer | null> {
  if (!projectId) return null;
  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
    });
    if (!payload.sub) return null;
    const email = typeof payload.email === "string" ? payload.email : undefined;
    return { uid: payload.sub, email };
  } catch {
    return null;
  }
}
