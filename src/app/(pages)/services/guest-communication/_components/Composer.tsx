"use client";

import { useEffect, useState } from "react";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";
import { SmartLink } from "@/components/ui/SmartLink";

/**
 * A message composer that floats at the bottom of the screen once you scroll past the hero,
 * and steps aside near the footer. It's this page's call to action.
 */
export function Composer() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const nearEnd = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight) < 700;
      setShow(window.scrollY > 900 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn("pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 transition-all duration-500", show ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}
      aria-hidden={!show}
    >
      <SmartLink
        href={brand.links.bookCall}
        tabIndex={show ? 0 : -1}
        className="group pointer-events-auto flex w-full max-w-[520px] items-center gap-3 rounded-full bg-white/85 py-2 pr-2 pl-5 text-navy no-underline shadow-[0_18px_50px_-12px_rgba(20,33,43,0.35)] ring-1 ring-grey-200 backdrop-blur-xl hover:text-navy"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium">Hand your inbox to our team…</span>
          <span className="block truncate text-[12px] text-grey-500">Replies {brand.hours.label}</span>
        </span>
        <span className="flex h-10 flex-none items-center gap-2 rounded-full bg-pink px-4 text-[14px] font-semibold text-navy transition-colors group-hover:bg-navy group-hover:text-white">
          Book a call
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </SmartLink>
    </div>
  );
}
