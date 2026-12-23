"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { trackResource } from "@/lib/resources/analytics";
import { EmailSignup } from "./Forms";


export type BoxFile = { id: string; formatLabel: string; size: string; href: string; pdf: boolean };

/**
 * The download box: the main file downloads straight away (no sign-up), other
 * formats and Print below, and an optional "Email it to me" that nothing
 * depends on. Sticks in view on desktop.
 */
/** The spreadsheet "Download" panel's facts about the main file. */
export type BoxDetails = { name: string; format: string; size: string; version: string; updated: string | null; note: string };

export function DownloadBox({ slug, title, main, others, emailToMe, meta, details, mainLabel }: { slug: string; title: string; main: BoxFile | null; others: BoxFile[]; emailToMe: boolean; meta: string; details?: BoxDetails | null; /** Overrides "Download free (format, size)", e.g. "Download all (ZIP, 524 KB)". */ mainLabel?: string }) {
  const [emailOpen, setEmailOpen] = useState(false);
  const dl = (f: BoxFile) => trackResource("resource_downloaded", { slug, format: f.formatLabel.toLowerCase() });
  return (
    <aside className="rounded-[28px] bg-white p-6 shadow-[0_10px_40px_rgba(20,33,43,0.10)] ring-1 ring-grey-200 md:p-7" aria-label={`Download ${title}`} data-download-box>
      <p className="m-0 flex items-center gap-2 text-[15px] font-semibold text-grey-500">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-pink" />
        Free · No sign-up
      </p>
      {main ? (
        <a href={main.href} className="ui-btn ui-btn-pink mt-4 h-auto min-h-14 w-full py-3 text-center text-[16px] leading-snug whitespace-normal" onClick={() => dl(main)} data-download={main.formatLabel}>
          {mainLabel ?? `Download free (${main.formatLabel}, ${main.size})`}
        </a>
      ) : (
        <p className="m-0 mt-4 rounded-[16px] bg-grey-50 px-4 py-3 text-sm font-semibold text-navy">The file is being updated. Check back soon.</p>
      )}
      {details && main ? (
        <>
          <dl className="m-0 mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[13px]" data-download-details>
            {(
              [
                ["File", details.name],
                ["Format", details.format],
                ["Size", details.size],
                ["Version", details.version],
                ...(details.updated ? [["Updated", details.updated]] : []),
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-medium text-grey-500">{k}</dt>
                <dd className="m-0 break-all text-navy" data-detail={k.toLowerCase()}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="m-0 mt-3 text-[13.5px] font-semibold text-navy" data-download-note>
            {details.note}
          </p>
        </>
      ) : (
        <p className="m-0 mt-3 text-[13px] text-grey-500">{meta}</p>
      )}
      {(others.length > 0 || main?.pdf) && (
        <div className="mt-5 grid gap-2 border-t border-grey-200 pt-5">
          {others.map((f) => (
            <a key={f.id} href={f.href} className="ui-btn ui-btn-secondary h-auto min-h-12 w-full py-2.5 text-center leading-snug whitespace-normal" onClick={() => dl(f)} data-download={f.formatLabel}>
              {details ? `Download the ${f.formatLabel} (${f.size})` : `Download the ${f.formatLabel} version (${f.size})`}
            </a>
          ))}
          {main?.pdf && (
            <a href={`${main.href}?view=print`} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-secondary h-auto min-h-12 w-full py-2.5 text-center leading-snug whitespace-normal" data-print aria-label="Print (opens the PDF in a new tab)">
              Print
            </a>
          )}
        </div>
      )}
      {emailToMe && main && (
        <div className="mt-5 border-t border-grey-200 pt-4">
          {!emailOpen ? (
            <button type="button" className="min-h-11 cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-navy underline underline-offset-2" onClick={() => setEmailOpen(true)} data-email-open>
              Email it to me (optional)
            </button>
          ) : (
            <EmailSignup id="email-me" slug={`resource-${slug}`.slice(0, 80)} label="Your email" consent={`Email me “${title}” and occasional updates to it. Unsubscribe any time.`} button="Email it to me" event="resource_downloaded" />
          )}
        </div>
      )}
      <p className="m-0 mt-4 text-[12.5px] text-grey-500">We only use your email if you choose to give it.</p>
    </aside>
  );
}

export type PreviewImg = { src: string; width: number; height: number; alt: string; /** Shown under the thumbnail instead of "Page N" (e.g. a workbook tab's name). */ caption?: string };

/** Page thumbnails that enlarge (keyboard accessible: Enter to open, arrows to move, Esc to close). Sheets scroll sideways. */
export function PreviewGallery({ images, sheet, title }: { images: PreviewImg[]; sheet: boolean; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);
  const go = (n: number) => setOpen((n + images.length) % images.length);
  return (
    <>
      <div className={cn(sheet ? "flex gap-4 overflow-x-auto pb-3" : "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4")} data-preview-gallery tabIndex={sheet ? 0 : undefined} aria-label={sheet ? `${title} preview, scroll sideways` : undefined} role={sheet ? "region" : undefined}>
        {images.map((img, i) => (
          <button key={img.src} type="button" onClick={() => setOpen(i)} className={cn("group cursor-zoom-in rounded-[14px] bg-grey-50 p-2 text-left transition-colors hover:bg-grey-100", sheet && "w-[300px] flex-none")} aria-label={`Enlarge: ${img.alt}`} data-preview-thumb={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- fixed size, lazy */}
            <img src={img.src} width={img.width} height={img.height} alt="" loading="lazy" decoding="async" className="block h-auto w-full rounded-[4px]" />
            <span className="mt-1.5 block px-0.5 text-[12px] font-semibold text-grey-500">{img.caption ?? `Page ${i + 1}`}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go((open ?? 0) + 1);
          if (e.key === "ArrowLeft") go((open ?? 0) - 1);
        }}
        className="m-auto max-h-[92vh] w-[min(920px,94vw)] rounded-[24px] border-0 bg-white p-0 backdrop:bg-navy/70"
        aria-label={open !== null ? images[open].alt : "Preview"}
        data-preview-dialog
      >
        {open !== null && (
          <div className="grid gap-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 text-sm font-bold">
                {images[open].caption ? `${images[open].caption} (${open + 1} of ${images.length})` : `Page ${open + 1} of ${images.length}`}
              </p>
              <div className="flex gap-2">
                {images.length > 1 && (
                  <>
                    <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => go(open - 1)} aria-label="Previous page">
                      ←
                    </button>
                    <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => go(open + 1)} aria-label="Next page">
                      →
                    </button>
                  </>
                )}
                <button type="button" className="btn btn-ink min-h-11 px-3" onClick={() => setOpen(null)} data-preview-close>
                  Close
                </button>
              </div>
            </div>
            <div className="max-h-[78vh] overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element -- the enlarged page */}
              <img src={images[open].src} width={images[open].width} height={images[open].height} alt={images[open].alt} className="block h-auto w-full" />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
