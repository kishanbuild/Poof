import { randomUUID } from "crypto";

export const ALLOWED_VIBES = [
  "💬",
  "🌌",
  "🎮",
  "🐣",
  "🧋",
  "🎧",
  "📘",
  "🎨",
  "🌿",
  "🏖️",
  "✨",
  "❤️",
  "🔥",
] as const;

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

// Strict MIME-to-extension allowlist prevents stored HTML/SVG/JS XSS via /uploads/
export const SAFE_UPLOAD_MIME_TO_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "audio/webm": ".webm",
  "audio/mpeg": ".mp3",
  "audio/mp4": ".m4a",
  "audio/wav": ".wav",
  "audio/ogg": ".ogg",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "application/pdf": ".pdf",
  "text/plain": ".txt",
};

const ROOM_CODE_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

export function sanitizeRoomCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!ROOM_CODE_PATTERN.test(trimmed)) return null;
  return trimmed;
}

export function sanitizeDisplayName(raw: unknown): string {
  if (typeof raw !== "string") return "Anonymous";
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 32);
  return cleaned || "Anonymous";
}

export function sanitizeVibe(raw: unknown): string {
  if (typeof raw === "string" && (ALLOWED_VIBES as readonly string[]).includes(raw)) {
    return raw;
  }
  return "💬";
}

export function sanitizeFileDisplayName(raw: unknown): string {
  if (typeof raw !== "string") return "attachment";
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F/\\]/g, "_")
    .trim()
    .slice(0, 120);
  return cleaned || "attachment";
}

export function isPrivateOrReservedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return true;
  }
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [, a, b] = ipv4.map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  if (host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:")) {
    return true;
  }
  return false;
}

export function getSafeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Permit local sanitized relative uploads paths (single slash, no traversal)
  if (/^\/uploads\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (isPrivateOrReservedHost(parsed.hostname)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveSafeUploadExtension(mimeType: string | undefined): string | null {
  if (!mimeType) return null;
  // Strip optional parameters such as `audio/webm;codecs=opus`
  const baseMime = mimeType.split(";")[0]?.trim().toLowerCase();
  if (!baseMime) return null;
  return SAFE_UPLOAD_MIME_TO_EXT[baseMime] || null;
}

export function generateSafeUploadName(ext: string): string {
  return `${randomUUID()}${ext}`;
}

export function isOriginAllowed(
  origin: string | undefined,
  allowedCsv: string | undefined
): boolean {
  if (!allowedCsv?.trim()) return true;
  const allowlist = allowedCsv
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  if (allowlist.includes("*")) return true;
  if (!origin) return false;
  return allowlist.includes(origin);
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateBucket>();
  return function checkLimit(key: string): boolean {
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || now > existing.resetAt) {
      if (buckets.size > 5000) buckets.clear();
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (existing.count >= maxRequests) return false;
    existing.count += 1;
    return true;
  };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}
