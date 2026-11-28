/** "Request a resource": the form's server-side checks, and a simple per-IP rate limit. */
import { z } from "zod";

export const RequestBody = z
  .object({
    idea: z.string().trim().min(3).max(160),
    email: z.union([z.email().max(254), z.literal("")]).optional(),
    message: z.string().trim().max(800).optional(),
    /** Honeypot: people never see this field, so it must be empty. */
    website: z.string().max(200).optional(),
  })
  .strict();

export type RequestCheck = { ok: true; bot: boolean; data: { idea: string; email: string | null; message: string | null } } | { ok: false; error: string; field?: string };

export function checkRequest(body: unknown): RequestCheck {
  const parsed = RequestBody.safeParse(body);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0] ?? "");
    const error = field === "idea" ? "Tell us the resource you’d like (at least 3 characters)." : field === "email" ? "Check your email address, or leave it empty." : field === "message" ? "Keep the message under 800 characters." : "Please check the form.";
    return { ok: false, error, field };
  }
  const { website, idea, email, message } = parsed.data;
  return { ok: true, bot: !!website, data: { idea, email: email ? email.toLowerCase() : null, message: message || null } };
}

/** At most `limit` requests per `windowMs` per key (kept in memory on each server). */
export function rateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()) => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
    return recent.length > limit;
  };
}

/** The visitor's IP for rate limiting (never stored). */
export const clientIp = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
