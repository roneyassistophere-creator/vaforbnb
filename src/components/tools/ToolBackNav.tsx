"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { routes } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { jobs, tools } from "@/content/tools/catalog";

/** sessionStorage key the hub sets when a tool card is clicked, so the tool page can go back in history. */
export const HUB_RETURN_KEY = "vfb:tools-hub-return";

/** The tool a path belongs to (event calendar city pages count as the calendar). */
const toolFor = (path: string) => tools.find((t) => t.href && (path === t.href || path.startsWith(`${t.href}/`)));

/**
 * Back to the hub. If the visitor came from the hub, go back in history so
 * their search, filter and scroll position return; otherwise open the hub at
 * this tool's card.
 */
function useBack(path: string) {
  const tool = toolFor(path);
  const href = tool ? `${routes.freeTools}#${tool.id}` : routes.freeTools;
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    try {
      // Set by the hub when a tool card is clicked (in-app navigation keeps no referrer).
      const saved = JSON.parse(sessionStorage.getItem(HUB_RETURN_KEY) ?? "null") as { to?: string } | null;
      const fromHubInApp = !!saved?.to && (path === saved.to || path.startsWith(`${saved.to}/`));
      const ref = document.referrer ? new URL(document.referrer) : null;
      const fromHubPage = !!ref && ref.origin === window.location.origin && ref.pathname === routes.freeTools;
      if ((fromHubInApp || fromHubPage) && window.history.length > 1) {
        e.preventDefault();
        sessionStorage.removeItem(HUB_RETURN_KEY);
        window.history.back();
      }
    } catch {
      // Fall through to the normal link.
    }
  };
  return { tool, href, onClick };
}

const Chevron = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

/** Top of every tool page: a clear way back to all tools, and to this tool's group. */
export function ToolBackBar({ path }: { path: string }) {
  const { tool, href, onClick } = useBack(path);
  // A note for a different tool is stale (the visitor went elsewhere): drop it.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(HUB_RETURN_KEY) ?? "null") as { to?: string } | null;
      if (saved?.to && path !== saved.to && !path.startsWith(`${saved.to}/`)) sessionStorage.removeItem(HUB_RETURN_KEY);
    } catch {
      // Storage blocked or bad JSON: the link still works.
    }
  }, [path]);
  const job = tool ? jobs[tool.job] : null;
  return (
    <div className="border-b border-grey-100 bg-white" data-tool-back>
      <div className="wrap flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        <Link
          href={href}
          onClick={onClick}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-grey-50 pr-4 pl-3 text-[14px] font-semibold text-navy no-underline ring-1 ring-grey-200 transition-shadow hover:ring-navy"
          data-back-link="top"
        >
          <Chevron />
          All free tools
        </Link>
        {job && (
          <Link href={`${routes.freeTools}?job=${job.slug}#all`} className="hidden text-[14px] font-medium text-grey-500 no-underline hover:text-navy sm:inline" data-back-job>
            More <span className="text-navy">{job.t}</span> tools <span className="text-pink">›</span>
          </Link>
        )}
      </div>
    </div>
  );
}

/** A small floating "All tools" button that appears when scrolling back up a long tool page. */
export function ToolBackFloat({ path }: { path: string }) {
  const { href, onClick } = useBack(path);
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // Show when scrolling up past the top of the page; hide when scrolling down or near the top.
      if (y <= 600 || y > last + 4) setShow(false);
      else if (y < last - 4) setShow(true);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <Link
      href={href}
      onClick={onClick}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={cn(
        "fixed top-[calc(var(--hdr,0px)+0.75rem)] left-3 z-50 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-navy/90 pr-4 pl-3 text-[14px] font-semibold text-white no-underline shadow-[0_8px_24px_rgba(20,33,43,0.2)] backdrop-blur-md transition-all duration-300 md:top-[calc(var(--hdr,0px)+1rem)] md:left-4",
        show ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
      )}
      data-back-link="float"
    >
      <Chevron />
      All tools
    </Link>
  );
}

/** End of every tool page: what next. */
export function ToolBackEnd({ path }: { path: string }) {
  const { tool, href, onClick } = useBack(path);
  const job = tool ? jobs[tool.job] : null;
  return (
    <section className="bg-white py-16 md:py-20" data-tool-back-end>
      <div className="wrap">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-grey-50 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <p className="m-0 text-[22px] font-semibold tracking-[-0.02em] text-navy">Done with this tool?</p>
            <p className="m-0 mt-1.5 text-[15px] text-grey-500">There are {tools.filter((t) => t.status === "live").length} free tools for UK hosts. No login needed.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={href} onClick={onClick} className="ui-btn ui-btn-primary" data-back-link="end">
              <Chevron />
              Back to all free tools
            </Link>
            {job && (
              <Link href={`${routes.freeTools}?job=${job.slug}#all`} className="ui-btn ui-btn-secondary bg-white">
                More {job.t} tools
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
