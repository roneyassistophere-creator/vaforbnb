import { countDownload, publishedResource } from "@/lib/server/resources";
import { getDownloadUrl } from "@/lib/server/storage";
import { currentFiles } from "@/lib/resources/logic";

/**
 * GET /free-resources/[slug]/download/[fileId]: the current file of a published
 * resource, straight away (no sign-up). Counts one download in total (no
 * personal data), then redirects to a short-lived storage link with the
 * proper file name. ?view=print opens a PDF in the browser instead.
 * Archived (older) versions are never served here.
 */
export async function GET(request: Request, ctx: RouteContext<"/free-resources/[slug]/download/[fileId]">) {
  const { slug, fileId } = await ctx.params;
  const r = await publishedResource(slug);
  const f = r ? currentFiles(r.files).find((x) => x.id === fileId) : undefined;
  if (!r || !f) return new Response("Not found", { status: 404 });
  const print = new URL(request.url).searchParams.get("view") === "print" && f.contentType === "application/pdf";
  try {
    await countDownload("resource", r.id);
  } catch (error) {
    console.error("[resources] download count failed:", error);
  }
  const url = await getDownloadUrl(f.key, { filename: f.filename, inline: print, expiresIn: 300 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
