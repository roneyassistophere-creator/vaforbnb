import { revalidateTag } from "next/cache";
import { countDownload, resourcesTag } from "@/lib/server/resources";
import { packForFiles, syncPack } from "@/lib/server/packs";
import { getFileBytes } from "@/lib/server/storage";

/**
 * GET /free-resources/packs/[slug]/download: "Download all". Serves the cached
 * zip (the latest published file of each member, the launch plan PDF and a
 * README). It's rebuilt only if a member changed since the last build, never
 * on every click. Counts one pack download in total (no personal data).
 * Signed-in admin users can also download a draft pack (not counted).
 */
export async function GET(_: Request, ctx: RouteContext<"/free-resources/packs/[slug]/download">) {
  const { slug } = await ctx.params;
  const found = await packForFiles(slug);
  if (!found) return new Response("Not found", { status: 404 });
  const { pack, draftPreview } = found;
  const { changed, build } = await syncPack(pack);
  if (changed) revalidateTag(resourcesTag, { expire: 0 });
  if (!build?.zipKey) return new Response("This pack has no files yet.", { status: 404 });
  const zip = await getFileBytes(build.zipKey);
  if (!draftPreview) {
    try {
      await countDownload("pack", pack.id);
    } catch (error) {
      console.error("[resources] pack count failed:", error);
    }
  }
  return new Response(zip as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${build.zipName}"`,
      "Content-Length": String(zip.length),
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      "X-Pack-Version": build.version,
      "X-Pack-Built": build.builtAt,
    },
  });
}
