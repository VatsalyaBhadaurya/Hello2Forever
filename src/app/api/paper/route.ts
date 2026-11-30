import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { verificationEnabled, verifyIdToken } from "@/lib/verify-token";

const PDF_PATH = path.join(
  process.cwd(),
  "paper",
  "From_Hello_to_Forever_Vatsalya_Bhadaurya.pdf",
);

// Local-dev escape hatch: serve the PDF without a verified token.
// Must stay false/undefined in any real deployment.
const ALLOW_UNAUTH = process.env.ALLOW_UNAUTH_PAPER === "true";

function unauthorized() {
  return new Response(JSON.stringify({ error: "unauthorized" }), {
    status: 401,
    headers: { "content-type": "application/json" },
  });
}

export async function GET(req: NextRequest) {
  const authz = req.headers.get("authorization");
  const token = authz?.startsWith("Bearer ") ? authz.slice(7) : null;

  let viewer: string | null = null;
  if (token && verificationEnabled) {
    const decoded = await verifyIdToken(token);
    if (decoded) viewer = decoded.email ?? decoded.uid;
  }

  if (!viewer && !ALLOW_UNAUTH) return unauthorized();

  let bytes: Buffer;
  try {
    bytes = await readFile(PDF_PATH);
  } catch {
    return new Response(JSON.stringify({ error: "paper_not_found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }

  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "content-type": "application/pdf",
      "content-disposition": 'inline; filename="paper.pdf"',
      "cache-control": "private, no-store, max-age=0",
      "x-viewer": viewer ?? "preview",
    },
  });
}
