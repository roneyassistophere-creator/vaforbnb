import { publishedResource } from "@/lib/server/resources";
import { getDownloadUrl } from "@/lib/server/storage";

/** GET /free-resources/[slug]/preview/[fileId]: a preview image of a published resource (short redirect to storage). */
export async function GET(_: Request, ctx: RouteContext<"/free-resources/[slug]/preview/[fileId]">) {
  const { slug, fileId } = await ctx.params;
  const r = await publishedResource(slug);
  const f = r?.files.find((x) => x.id === fileId && x.kind === "preview" && !x.archived);
  if (!f) return new Response("Not found", { status: 404 });
  const url = await getDownloadUrl(f.key, { expiresIn: 3600 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=1800" } });
}
