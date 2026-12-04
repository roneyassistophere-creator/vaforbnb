import { revalidateTag } from "next/cache";
import { resourcesTag } from "@/lib/server/resources";
import { packForFiles, syncPack } from "@/lib/server/packs";
import { getFileBytes } from "@/lib/server/storage";

/** GET /free-resources/packs/[slug]/plan: the launch plan PDF (opens to print; ?download saves it). */
export async function GET(request: Request, ctx: RouteContext<"/free-resources/packs/[slug]/plan">) {
  const { slug } = await ctx.params;
  const found = await packForFiles(slug);
  if (!found) return new Response("Not found", { status: 404 });
  const { changed, build } = await syncPack(found.pack);
  if (changed) revalidateTag(resourcesTag, { expire: 0 });
  if (!build?.planKey) return new Response("This pack has no plan yet.", { status: 404 });
  const pdf = await getFileBytes(build.planKey);
  const mode = new URL(request.url).searchParams.has("download") ? "attachment" : "inline";
  return new Response(pdf as BodyInit, {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `${mode}; filename="${build.planName}"`, "Content-Length": String(pdf.length), "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
