import { resourceRequests } from "@/db/schema";
import { getDb } from "@/lib/server/db";
import { checkRequest, clientIp, rateLimiter } from "@/lib/resources/requests";

/**
 * POST /api/resource-requests: "Request a resource" from /free-resources.
 * Strict fields, honeypot, per-IP rate limit (5 well-formed requests an hour;
 * 50 outside production so test runs don't lock it). Goes to
 * Admin › Free resources › Requests inbox; the optional email is deleted when
 * the request is closed.
 */
const limited = rateLimiter(process.env.NODE_ENV === "production" ? 5 : 50, 60 * 60 * 1000);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const r = checkRequest(body);
  if (!r.ok) return Response.json({ ok: false, error: r.error, field: r.field }, { status: 400 });
  if (limited(clientIp(request.headers))) return Response.json({ ok: false, error: "Too many requests from here. Try again in an hour." }, { status: 429 });
  // Bots get the same answer, and nothing is stored.
  if (r.bot) return Response.json({ ok: true });
  try {
    await getDb().insert(resourceRequests).values(r.data);
  } catch (error) {
    console.error("[resource-requests] insert failed:", error);
    return Response.json({ ok: false, error: "Couldn’t send right now. Please try again later." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
