"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  /** Returns a Firebase ID token to authorize the PDF fetch, or null in preview. */
  getToken: () => Promise<string | null>;
  /** Label tiled across every page as a watermark (usually the viewer's email). */
  viewerLabel: string;
};

type Status = "loading" | "ready" | "error";

const MAX_PAGE_WIDTH = 880;

function drawWatermark(
  canvas: HTMLCanvasElement,
  dpr: number,
  label: string,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const text = `${label} · confidential`;
  ctx.save();
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = "#1f4e9c";
  ctx.font = `${Math.round(13 * dpr)}px -apple-system, Segoe UI, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 7);
  const stepX = 340 * dpr;
  const stepY = 96 * dpr;
  for (let y = -h; y < h; y += stepY) {
    for (let x = -w; x < w; x += stepX) {
      ctx.fillText(text, x, y);
    }
  }
  ctx.restore();
}

export function ProtectedReader({ getToken, viewerLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [pageCount, setPageCount] = useState(0);
  const [obscured, setObscured] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const renderedRef = useRef(false);

  const render = useCallback(async () => {
    if (renderedRef.current) return;
    renderedRef.current = true;

    const host = pagesRef.current;
    if (!host) return;

    try {
      // Legacy build: transpiled + polyfilled for broader browser support
      // (the default build assumes very modern APIs like Uint8Array.toHex).
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      // Versioned filename so an old cached worker is never reused.
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.6.5.438.mjs";

      const token = await getToken();
      const res = await fetch("/api/paper", {
        headers: token ? { authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
      const data = await res.arrayBuffer();

      const pdf = await pdfjs.getDocument({ data }).promise;
      setPageCount(pdf.numPages);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const avail = host.clientWidth || MAX_PAGE_WIDTH;
      const targetWidth = Math.min(avail, MAX_PAGE_WIDTH);

      host.replaceChildren();
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const base = page.getViewport({ scale: 1 });
        const scale = targetWidth / base.width;
        const viewport = page.getViewport({ scale: scale * dpr });

        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;
        canvas.className =
          "block w-full rounded-md bg-white shadow-card ring-1 ring-paper-line";
        canvas.setAttribute("draggable", "false");

        try {
          await page.render({ canvas, viewport }).promise;
          drawWatermark(canvas, dpr, viewerLabel);
          host.appendChild(canvas);
        } catch (pageErr) {
          console.error("[reader] page", i, pageErr);
        }
      }
      if (!host.childElementCount) throw new Error("No pages could be rendered.");
      setStatus("ready");
    } catch (err) {
      console.error("[reader]", err);
      const e = err as { name?: string; message?: string };
      setErrMsg([e?.name, e?.message].filter(Boolean).join(": ") || String(err));
      setStatus("error");
    }
  }, [getToken, viewerLabel]);

  useEffect(() => {
    render();
  }, [render]);

  // Obscure the content when the window loses focus / is hidden — deters
  // screenshot tools and screen sharing when the reader isn't actively viewed.
  useEffect(() => {
    const hide = () => setObscured(true);
    const show = () => setObscured(false);
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);
    const onVis = () =>
      document.visibilityState === "hidden" ? hide() : show();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("blur", hide);
      window.removeEventListener("focus", show);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Block print / save shortcuts; best-effort clipboard clear on PrintScreen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "p" || k === "s")) {
        e.preventDefault();
        setObscured(true);
        setTimeout(() => setObscured(false), 1200);
      }
      if (k === "printscreen") {
        navigator.clipboard?.writeText("").catch(() => {});
        setObscured(true);
        setTimeout(() => setObscured(false), 1200);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={containerRef}
      className="no-print no-select relative"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-vblue/20 bg-vblue-wash px-4 py-2.5 text-xs text-vblue">
        <span className="inline-flex min-w-0 items-center gap-2">
          <LockGlyph />
          <span className="min-w-0">
            Protected preview — watermarked to{" "}
            <strong className="font-semibold break-all">{viewerLabel}</strong>
          </span>
        </span>
        {status === "ready" && (
          <span className="shrink-0 text-vblue/70">{pageCount} pages</span>
        )}
      </div>

      <div
        className={`relative transition-[filter] duration-200 ${
          obscured ? "pointer-events-none blur-xl grayscale" : ""
        }`}
      >
        <div
          ref={pagesRef}
          className="mx-auto flex max-w-[880px] flex-col items-center gap-5"
        />

        {status === "loading" && (
          <div className="flex flex-col items-center gap-3 py-24 text-ink-soft">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-vblue/30 border-t-vblue" />
            Rendering the paper…
          </div>
        )}
        {status === "error" && (
          <div className="rounded-lg border border-vred/30 bg-vred/5 px-5 py-8 text-center text-sm text-vred">
            Could not load the paper. Please make sure you are signed in and try
            again.
            {errMsg && (
              <div className="mt-2 font-mono text-xs text-vred/70">{errMsg}</div>
            )}
          </div>
        )}
      </div>

      {obscured && status === "ready" && (
        <div className="pointer-events-none absolute inset-0 top-14 flex items-start justify-center">
          <span className="mt-24 rounded-full bg-ink/80 px-4 py-2 text-sm text-white">
            Paused — return focus to the page to keep reading
          </span>
        </div>
      )}
    </div>
  );
}

function LockGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="5"
        y="11"
        width="14"
        height="9"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 11V8a4 4 0 0 1 8 0v3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}
