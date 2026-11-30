import type { NextRequest } from "next/server";
import { verificationEnabled, verifyIdToken } from "@/lib/verify-token";
import { estimateFromChat } from "@/lib/chat-parse";
import { analyze, CEILING } from "@/lib/vats";

// Same local-dev escape hatch as the paper route.
const ALLOW_UNAUTH = process.env.ALLOW_UNAUTH_PAPER === "true";
const MAX_CHARS = 2_000_000;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  // Require sign-in: chat text is personal data (ethics).
  const authz = req.headers.get("authorization");
  const token = authz?.startsWith("Bearer ") ? authz.slice(7) : null;
  let viewer: string | null = null;
  if (token && verificationEnabled) {
    const decoded = await verifyIdToken(token);
    if (decoded) viewer = decoded.email ?? decoded.uid;
  }
  if (!viewer && !ALLOW_UNAUTH) return json({ error: "unauthorized" }, 401);

  let body: { text?: string; online?: boolean; consent?: boolean };
  try {
    body = await req.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  if (!body.consent) return json({ error: "consent_required" }, 400);
  const text = typeof body.text === "string" ? body.text : "";
  if (!text.trim()) return json({ error: "empty" }, 400);
  if (text.length > MAX_CHARS) return json({ error: "too_large" }, 413);

  // Process entirely in memory. The raw text is never stored or returned.
  const est = estimateFromChat(text);
  if ("error" in est) return json({ error: "parse", message: est.error }, 422);

  const result = analyze({ ...est.signals, online: !!body.online }, 6000);

  return json({
    estimate: { confidence: est.confidence, meta: est.meta },
    result: {
      signals: result.signals,
      steps: result.stage.steps,
      product: result.stage.product,
      pLtr: result.pLtr,
      funnel: result.funnel,
      levers: result.levers,
    },
    ceiling: CEILING,
  });
}
