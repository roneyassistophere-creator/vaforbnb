import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { toolPath } from "@/content/tools/certificateReminders";
import { getFigures } from "@/lib/server/figures";
import { getPublicResourceData } from "@/lib/server/resources";
import { pickFigures } from "@/lib/tools/figures";
import { figureKeys } from "@/lib/tools/certificates";
import { CertificateReminders } from "./CertificateReminders";

const LOG_SLUG = "certificate-and-renewal-log";

/** Server side: reads the stored figures (cached) and hands the browser only the ones it needs. */
export async function CertificateRemindersSection() {
  const [figures, resources] = await Promise.all([getFigures(), getPublicResourceData()]);
  // "Import from your log" links the log's page once it's published.
  const logHref = resources.resources.some((r) => r.slug === LOG_SLUG) ? `/free-resources/${LOG_SLUG}` : null;
  return <CertificateReminders figures={pickFigures(figures, figureKeys)} site={{ url: brand.siteUrl, toolPath, rulesPath: routes.ukRules }} logHref={logHref} />;
}
