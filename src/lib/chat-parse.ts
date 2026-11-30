import type { Signals } from "./vats";

/**
 * Parse a WhatsApp / iMessage-style text export into estimated VATS signals.
 * Pure and in-memory: it returns only aggregate numbers and never echoes the
 * message text. Latency and symmetry are reliable; attunement, velocity and
 * hours are rough proxies and are labelled low-confidence.
 */

export type Confidence = "high" | "medium" | "low";

export type ChatEstimate = {
  signals: Omit<Signals, "online">;
  confidence: Record<"A" | "S" | "V" | "hours" | "latency", Confidence>;
  meta: { messages: number; senders: string[]; spanDays: number };
};

type Msg = { t: number; sender: string; text: string };

const HOUR = 3600_000;
const SESSION_GAP = 6 * HOUR; // a new "conversation" after 6h of silence
const REPLY_WINDOW = 24 * HOUR; // ignore gaps longer than this for latency

// Leading timestamp patterns: "12/31/23, 11:59 PM - " and "[2023-12-31, 23:59:59] "
const LINE = /^\[?(\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[APap][Mm])?)\]?\s*[-–]?\s*([^:]{1,40}?):\s(.*)$/;

const FEELING_WORDS = [
  "love","miss","happy","sad","scared","afraid","excited","nervous","hope",
  "feel","felt","feeling","trust","sorry","grateful","proud","lonely","hurt",
  "care","dream","future","honest","vulnerable","anxious","comfort","safe",
];

function parseWhen(date: string, time: string): number | null {
  const d = date.split(/[/.-]/).map(Number);
  if (d.length !== 3 || d.some(Number.isNaN)) return null;
  let year: number, month: number, day: number;
  if (d[0] > 31) {
    [year, month, day] = d; // YYYY-MM-DD
  } else if (d[0] > 12) {
    [day, month, year] = d; // DD/MM/YYYY
  } else {
    [month, day, year] = d; // MM/DD/YYYY (fallback)
  }
  if (year < 100) year += 2000;

  const m = time.trim().match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([APap][Mm])?/);
  if (!m) return null;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const ss = m[3] ? Number(m[3]) : 0;
  const ap = m[4]?.toLowerCase();
  if (ap === "pm" && hh < 12) hh += 12;
  if (ap === "am" && hh === 12) hh = 0;
  const ts = new Date(year, month - 1, day, hh, mm, ss).getTime();
  return Number.isNaN(ts) ? null : ts;
}

function parse(text: string): Msg[] {
  const out: Msg[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.match(LINE);
    if (m) {
      const t = parseWhen(m[1], m[2]);
      const sender = m[3].trim();
      // skip system lines (no real sender / media placeholders)
      if (t !== null && sender && !/^‎?$/.test(sender)) {
        out.push({ t, sender, text: m[4] });
      }
    } else if (out.length) {
      out[out.length - 1].text += " " + raw.trim();
    }
  }
  return out;
}

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export function estimateFromChat(text: string): ChatEstimate | { error: string } {
  const msgs = parse(text);
  if (msgs.length < 20)
    return { error: "Could not read enough messages. Export a chat as a .txt file (WhatsApp → Export chat → Without media)." };

  // two most frequent senders
  const counts = new Map<string, number>();
  for (const m of msgs) counts.set(m.sender, (counts.get(m.sender) ?? 0) + 1);
  const senders = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((e) => e[0]);
  if (senders.length < 2) return { error: "This looks like a one-sided export — two participants are needed." };

  const conv = msgs.filter((m) => senders.includes(m.sender));
  const [p1] = senders;
  const c1 = conv.filter((m) => m.sender === p1).length;
  const c2 = conv.length - c1;
  const balance = 1 - Math.abs(c1 - c2) / (c1 + c2);

  // Symmetry: who starts conversations (sessions split by 6h gaps)
  let sessionsP1 = 0;
  let sessions = 0;
  for (let i = 0; i < conv.length; i++) {
    if (i === 0 || conv[i].t - conv[i - 1].t > SESSION_GAP) {
      sessions++;
      if (conv[i].sender === p1) sessionsP1++;
    }
  }
  const shareP1 = sessions ? sessionsP1 / sessions : 0.5;
  const S = clamp(1 - 2 * Math.abs(shareP1 - 0.5));

  // Latency: median reply gap when the speaker changes, within a day
  const gaps: number[] = [];
  for (let i = 1; i < conv.length; i++) {
    if (conv[i].sender !== conv[i - 1].sender) {
      const g = conv[i].t - conv[i - 1].t;
      if (g > 0 && g < REPLY_WINDOW) gaps.push(g);
    }
  }
  const latency = clamp(median(gaps) / HOUR, 0.05, 72);

  // Attunement (proxy): do questions get answered + turn-taking balance
  let questions = 0;
  let answered = 0;
  for (let i = 0; i < conv.length; i++) {
    if (conv[i].text.includes("?")) {
      questions++;
      const next = conv[i + 1];
      if (next && next.sender !== conv[i].sender && next.t - conv[i].t < REPLY_WINDOW) answered++;
    }
  }
  const answerRate = questions ? answered / questions : balance;
  const A = clamp(0.7 * answerRate + 0.3 * balance);

  // Velocity (proxy): emotional-word density, lightly scaled
  let feeling = 0;
  let words = 0;
  for (const m of conv) {
    const w = m.text.toLowerCase().split(/\s+/);
    words += w.length;
    for (const token of w) if (FEELING_WORDS.includes(token.replace(/[^a-z]/g, ""))) feeling++;
  }
  const feelingRate = words ? feeling / words : 0;
  const V = clamp(0.1 + feelingRate * 12);

  // Hours (proxy): messages per active week → rough leisure hours
  const spanDays = (conv[conv.length - 1].t - conv[0].t) / (24 * HOUR);
  const weeks = Math.max(spanDays / 7, 1);
  const msgsPerWeek = conv.length / weeks;
  const hours = clamp(1 + msgsPerWeek / 45, 0.5, 12);

  return {
    signals: { A, S, V, hours, latency },
    confidence: { A: "low", S: "medium", V: "low", hours: "low", latency: "high" },
    meta: { messages: conv.length, senders, spanDays: Math.round(spanDays) },
  };
}
