"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  headerCtas,
  mainNav,
  routes,
  type NavGroup,
  type NavItem,
  type NavKey,
} from "@/config/navigation";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/ui/Logo";
import { SmartLink } from "@/components/ui/SmartLink";
import type { HeaderResources } from "@/lib/resources/types";
import { DesktopResourcesMenu, MobileResources } from "./ResourcesMenu";

export type HeaderCta = { label: string; href: string };

type Props = {
  active?: NavKey;
  /** Overrides the main header button for this page (e.g. "Free SEO check"). */
  cta?: HeaderCta;
  /** The Free resources mega menu (null hides the item until the section is live). */
  resources?: HeaderResources | null;
};

const linkCls = (isActive: boolean) =>
  cn(
    "no-underline transition-colors",
    isActive
      ? "text-navy underline decoration-pink decoration-2 underline-offset-[8px]"
      : "text-grey-700 hover:text-navy",
  );

/**
 * The header hides while you scroll down and slides back in as soon as you scroll up.
 * Its visible height is published as --hdr on <html>, so the pages' own sticky menus and
 * sidebars sit just below it (top: var(--hdr)) instead of underneath.
 */
function useRevealOnScrollUp(
  ref: React.RefObject<HTMLElement | null>,
  pinned: boolean,
) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    // A jump link (#section) scrolls the page on its own: don't bring the header back mid-jump.
    let jumping = false;
    let jumpTimer: ReturnType<typeof setTimeout> | undefined;
    const endJump = () => {
      jumping = false;
      last = window.scrollY;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (!a || a.getAttribute("href") === "#") return;
      jumping = true;
      setHidden(true);
      clearTimeout(jumpTimer);
      jumpTimer = setTimeout(endJump, 1200);
    };
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const h = ref.current?.offsetHeight ?? 0;
      if (y <= h) {
        setHidden(false);
        last = y;
        return;
      }
      if (jumping) return;
      const d = y - last;
      if (d > 8) setHidden(true);
      else if (d < -8) setHidden(false);
      else return;
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onScrollEnd = () => {
      if (jumping) {
        clearTimeout(jumpTimer);
        endJump();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      clearTimeout(jumpTimer);
    };
  }, [ref]);

  const shown = pinned || !hidden;
  useEffect(() => {
    const root = document.documentElement;
    const set = () => {
      const el = ref.current;
      // The bar only: an open phone menu shouldn't push the page's own menus down.
      const bar = el
        ? el.offsetHeight -
          (el.querySelector<HTMLElement>("#mobile-nav")?.offsetHeight ?? 0)
        : 0;
      root.style.setProperty("--hdr", shown ? `${bar}px` : "0px");
    };
    set();
    const ro = new ResizeObserver(set);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, [shown, ref]);
  return shown;
}

export function SiteHeader({ active, cta, resources }: Props) {
  const [open, setOpen] = useState(false);
  const primary = cta ?? headerCtas.primary;
  const ref = useRef<HTMLElement>(null);
  const shown = useRevealOnScrollUp(ref, open);

  return (
    <header
      ref={ref}
      className={cn(
        "sticky top-0 z-30 border-b border-grey-200 bg-white transition-transform duration-300 ease-out motion-reduce:transition-none",
        !shown && "-translate-y-full",
      )}
    >
      <div className="wrap flex min-h-16 items-center justify-between gap-5 md:min-h-[68px]">
        <Logo />

        <nav
          aria-label="Main"
          className="hidden items-center gap-5 text-[14.5px] font-medium tracking-[-0.01em] whitespace-nowrap lg:flex xl:gap-7"
        >
          {mainNav.map((item) =>
            item.key === "freeResources" ? (
              resources ? (
                <DesktopResourcesMenu
                  key={item.key}
                  data={resources}
                  isActive={item.key === active}
                />
              ) : null
            ) : item.dropdown ? (
              <DesktopDropdown
                key={item.key}
                item={item}
                isActive={item.key === active}
              />
            ) : (
              <Link
                key={item.key}
                href={item.href}
                aria-current={item.key === active ? "page" : undefined}
                className={linkCls(item.key === active)}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <SmartLink
            href={headerCtas.secondary.href}
            className="mr-2 hidden text-[14.5px] font-semibold tracking-[-0.01em] whitespace-nowrap text-navy no-underline hover:text-navy hover:underline hover:underline-offset-4 xl:inline"
          >
            {headerCtas.secondary.label}
          </SmartLink>
          {cta && (
            // Page-specific labels can be long: phones get the short default so the menu button stays on screen.
            <SmartLink
              href={headerCtas.primary.href}
              className="ui-btn ui-btn-primary ui-btn-sm sm:hidden"
            >
              {headerCtas.primary.label}
            </SmartLink>
          )}
          <SmartLink
            href={primary.href}
            className={cn(
              "ui-btn ui-btn-primary ui-btn-sm",
              cta && "hidden sm:inline-flex",
            )}
          >
            {primary.label}
          </SmartLink>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-grey-300 bg-white lg:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              {open ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="#14212B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="#14212B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <MobileNav
          active={active}
          resources={resources ?? null}
          onNavigate={() => setOpen(false)}
        />
      )}
    </header>
  );
}

/* --------------------------------------------------------------------------
   Desktop dropdown
   -------------------------------------------------------------------------- */

function DesktopDropdown({
  item,
  isActive,
}: {
  item: NavItem;
  isActive: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div className="flex items-center gap-1">
        <Link
          href={item.href}
          aria-current={isActive ? "page" : undefined}
          className={linkCls(isActive)}
        >
          {item.label}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="services-menu"
          aria-label={`${item.label} menu`}
          onClick={() => setOpen((v) => !v)}
          className="flex size-6 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-grey-700 hover:bg-grey-100 hover:text-navy"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn("transition-transform", open && "rotate-180")}
          >
            <path
              d="M6 9l6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {open && item.dropdown && (
        <div
          id="services-menu"
          className="absolute top-full left-1/2 -translate-x-1/2 pt-4"
        >
          <div className="w-[min(860px,calc(100vw-48px))] overflow-hidden rounded-[22px] border border-grey-200 bg-white shadow-[0_24px_60px_rgba(20,33,43,0.12)]">
            <div className="grid grid-cols-3 gap-2 p-5">
              {item.dropdown.map((g) => (
                <MenuGroup
                  key={g.heading}
                  group={g}
                  onNavigate={() => setOpen(false)}
                />
              ))}
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-grey-200 bg-grey-50 px-6 py-4">
              <p className="m-0 text-[13px] font-medium text-grey-500">
                Not sure what you need? Most hosts start with Run.
              </p>
              <Link
                href={routes.services}
                onClick={() => setOpen(false)}
                className="ui-link text-sm"
              >
                See all services
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuGroup({
  group,
  onNavigate,
}: {
  group: NavGroup;
  onNavigate: () => void;
}) {
  return (
    <div className="rounded-[14px] p-2">
      <p className="m-0 px-2.5 text-[13px] font-semibold text-grey-500">
        {group.heading}
      </p>
      <p className="m-0 mt-0.5 mb-2 px-2.5 text-[13px] text-grey-500">
        {group.line}
      </p>
      <ul className="m-0 grid list-none gap-0.5 p-0">
        {group.links.map((l) => (
          <li key={l.label}>
            <SmartLink
              href={l.href}
              onClick={onNavigate}
              className="flex items-center justify-between gap-2 rounded-[10px] px-2.5 py-2 text-[15px] font-semibold text-navy no-underline hover:bg-grey-50 hover:text-navy"
            >
              {l.label}
              {l.note && (
                <span className="pill px-2 py-0.5 text-[11px]">{l.note}</span>
              )}
            </SmartLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Mobile nav
   -------------------------------------------------------------------------- */

function MobileNav({
  active,
  resources,
  onNavigate,
}: {
  active?: NavKey;
  resources: HeaderResources | null;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <nav
      id="mobile-nav"
      aria-label="Mobile"
      className="max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain border-t border-grey-200 bg-white lg:hidden"
    >
      <div className="wrap flex flex-col py-2">
        {mainNav.map((item) =>
          item.key === "freeResources" ? (
            resources ? (
              <MobileResources
                key={item.key}
                data={resources}
                onNavigate={onNavigate}
              />
            ) : null
          ) : (
            <div
              key={item.key}
              className="border-b border-grey-200 last:border-b-0"
            >
              <div className="flex items-center justify-between">
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={item.key === active ? "page" : undefined}
                  className={cn(
                    "flex-1 py-3.5 text-base font-semibold text-navy no-underline",
                    item.key === active &&
                      "underline decoration-pink decoration-2 underline-offset-[6px]",
                  )}
                >
                  {item.label}
                </Link>
                {item.dropdown && (
                  <button
                    type="button"
                    aria-expanded={expanded === item.key}
                    aria-label={`Show ${item.label.toLowerCase()}`}
                    onClick={() =>
                      setExpanded((v) => (v === item.key ? null : item.key))
                    }
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full border-none bg-grey-100"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className={cn(
                        "transition-transform",
                        expanded === item.key && "rotate-180",
                      )}
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        fill="none"
                        stroke="#14212B"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
              </div>
              {item.dropdown && expanded === item.key && (
                <div className="grid gap-3 pb-3">
                  {item.dropdown.map((g) => (
                    <div key={g.heading}>
                      <p className="m-0 mb-1 text-[13px] font-semibold text-grey-500">
                        {g.heading}
                      </p>
                      {g.links.map((l) => (
                        <SmartLink
                          key={l.label}
                          href={l.href}
                          onClick={onNavigate}
                          className="flex items-center justify-between py-2 pl-3 text-[15px] font-medium text-navy no-underline"
                        >
                          {l.label}
                          {l.note && (
                            <span className="pill px-2 py-0.5 text-[11px]">
                              {l.note}
                            </span>
                          )}
                        </SmartLink>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ),
        )}
        <SmartLink
          href={headerCtas.secondary.href}
          className="ui-btn ui-btn-primary my-3"
        >
          Get a {headerCtas.secondary.label.toLowerCase()}
        </SmartLink>
      </div>
    </nav>
  );
}
