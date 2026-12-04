"use client";

import { trackResource } from "@/lib/resources/analytics";

export function PackDownloadAll({ slug, href, count, label }: { slug: string; href: string; count?: number; label?: string }) {
  return (
    <a href={href} className={label ? "btn btn-coral mt-3 min-h-14 w-full text-[16px]" : "btn btn-coral min-h-12"} onClick={() => trackResource("pack_downloaded", { slug })} data-download-all>
      {label ?? `Download all (${count} ${count === 1 ? "file" : "files"}, one zip)`}
    </a>
  );
}

export function TrackedDownload({ slug, format, href, label, name }: { slug: string; format: string; href: string; label: string; name: string }) {
  return (
    <a href={href} className="btn btn-outline min-h-12 w-full md:w-auto" onClick={() => trackResource("resource_downloaded", { slug, format: format.toLowerCase() })} aria-label={`${label}: ${name}`} data-download={slug}>
      {label}
    </a>
  );
}
