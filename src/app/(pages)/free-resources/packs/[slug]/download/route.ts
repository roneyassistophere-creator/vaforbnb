import { countDownload, publishedPack, publishedResource } from "@/lib/server/resources";
import { getFileBytes } from "@/lib/server/storage";
import { primaryFile } from "@/lib/resources/logic";
import { makeZip } from "@/lib/resources/zip";

/**
 * GET /free-resources/packs/[slug]/download: "Download all", one zip of the
 * current main file of each published resource in the pack, built on request.
 * Counts one pack download in total (no personal data).
 */
export async function GET(_: Request, ctx: RouteContext<"/free-resources/packs/[slug]/download">) {
  const { slug } = await ctx.params;
  const pack = await publishedPack(slug);
  if (!pack) return new Response("Not found", { status: 404 });
  const list = (await Promise.all(pack.content.resources.map((s) => publishedResource(s)))).filter((r) => r !== null);
  const files = list.map((r) => primaryFile(r)).filter((f) => f !== null);
  if (!files.length) return new Response("This pack has no files yet.", { status: 404 });
  const entries = await Promise.all(files.map(async (f) => ({ name: f.filename, data: await getFileBytes(f.key) })));
  const zip = makeZip(entries, new Date());
  try {
    await countDownload("pack", pack.id);
  } catch (error) {
    console.error("[resources] pack count failed:", error);
  }
  return new Response(zip as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="vaforbnb-${pack.slug}.zip"`,
      "Content-Length": String(zip.length),
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
