"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { routes } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { ICONS, type IconName } from "@/lib/icons";
import { trackResource } from "@/lib/resources/analytics";
import { menuLinkProps } from "@/lib/resources/logic";
import type { FormatKey, HeaderResources } from "@/lib/resources/types";

export const formatIcon: Record<FormatKey, IconName> = { pdf: "fmtPdf", template: "fmtTemplate", sheet: "fmtSheet", guide: "fmtGuide", pack: "fmtPack" };

function Svg({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const d = (ICONS as Record<string, string>)[name] ?? ICONS.doc;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Item = HeaderResources["columns"][number]["items"][number];

/** One resource or pack in the menu: icon, name, Free chip, optional badge, and a "for…" line shown on hover or focus. */
function MenuEntry({ item, newTab, onNavigate, mobile }: { item: Item; newTab: boolean; onNavigate: () => void; mobile?: boolean }) {
  const id = useId();
  const props = menuLinkProps(item.title, newTab);
  if (item.comingSoon)
    return (
      <div className={cn("flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-grey-500", mobile && "pl-3")} data-menu-item={item.slug} data-menu-soon>
        <span className="flex size-7 flex-none items-center justify-center rounded-[8px] bg-grey-50 text-grey-400">
          <Svg name={formatIcon[item.format]} size={16} />
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-1.5 text-[14.5px] leading-tight font-semibold">
          {item.title}
          <span className="rounded-full bg-grey-100 px-1.5 py-[1px] text-[10.5px] font-semibold text-grey-500">Coming soon</span>
        </span>
      </div>
    );
  return (
    <Link
      href={item.href}
      {...props}
      aria-describedby={item.forLine ? `${id}-for` : undefined}
      onClick={() => {
        trackResource("resource_clicked", { slug: item.slug, from: "menu" });
        onNavigate();
      }}
      className={cn("group flex min-h-11 gap-2.5 rounded-[10px] px-2.5 py-2 text-navy no-underline hover:bg-grey-50 hover:text-navy focus-visible:bg-grey-50", mobile && "pl-3")}
      data-menu-item={item.slug}
      data-menu-kind={item.kind}
    >
      <span className="mt-0.5 flex size-7 flex-none items-center justify-center rounded-[8px] bg-grey-100 text-navy">
        <Svg name={formatIcon[item.format]} size={16} />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex flex-wrap items-center gap-1.5 text-[14.5px] leading-tight font-semibold">
          {item.title}
          {newTab && <Svg name="newTab" size={13} className="text-grey-500" />}
          <span className="rounded-full bg-grey-100 px-1.5 py-[1px] text-[10.5px] font-semibold text-navy">Free</span>
          {item.badge && <span className="rounded-full bg-pink px-1.5 py-[1px] text-[10.5px] font-semibold text-navy" data-menu-badge>{item.badge}</span>}
        </span>
        {item.forLine && (
          <span id={`${id}-for`} className={cn("block truncate text-[12.5px] leading-snug text-grey-500", !mobile && "opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100")} data-menu-for>
            {item.forLine}
          </span>
        )}
      </span>
    </Link>
  );
}

const focusables = (root: HTMLElement | null) => (root ? [...root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")] : []);

/** Desktop mega menu: opens on hover, click/tap, Enter or Space; arrows or Tab move; Esc or a click outside closes. Focus is never trapped. */
export function DesktopResourcesMenu({ data, isActive }: { data: HeaderResources; isActive: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tracked = useRef(false);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    if (!open) {
      tracked.current = false;
      return;
    }
    if (!tracked.current) {
      tracked.current = true;
      trackResource("menu_opened");
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const onButtonKey = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => focusables(panel.current)[0]?.focus());
    }
  };
  const onPanelKey = (e: ReactKeyboardEvent) => {
    const list = focusables(panel.current);
    const i = list.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      list[(n + list.length) % list.length]?.focus();
    };
    if (e.key === "ArrowDown" || e.key === "ArrowRight") go(i + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      if (i <= 0) {
        e.preventDefault();
        button.current?.focus();
      } else go(i - 1);
    } else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
  };
  const close = () => setOpen(false);

  return (
    <div
      ref={wrap}
      onMouseEnter={show}
      onMouseLeave={hide}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="resources-menu"
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onButtonKey}
        className={cn(
          "flex cursor-pointer items-center gap-1 border-none bg-transparent p-0 text-[14.5px] font-medium tracking-[-0.01em] transition-colors",
          isActive ? "text-navy underline decoration-pink decoration-2 underline-offset-[8px]" : "text-grey-700 hover:text-navy",
        )}
        data-resources-button
      >
        Free resources
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" className={cn("transition-transform", open && "rotate-180")}>
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div id="resources-menu" ref={panel} hidden={!open} onKeyDown={onPanelKey} className="pointer-events-none absolute inset-x-0 top-full z-40 pt-0" data-resources-menu>
        {/* Only the card itself keeps the menu open: the space beside it doesn't catch the pointer. */}
        <div className="wrap pt-3">
          <div className="pointer-events-auto overflow-hidden rounded-[22px] border border-grey-200 bg-white shadow-[0_24px_60px_rgba(20,33,43,0.12)]">
            <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,0.85fr)] gap-1 p-4">
              {data.columns.map((c) => (
                <div key={c.key} className="min-w-0 p-1" data-menu-column={c.key}>
                  <p className="m-0 mb-1.5 flex items-center gap-2 px-2.5 text-[13px] font-semibold text-grey-500">{c.title}</p>
                  {c.items.length ? (
                    <ul className="m-0 grid list-none gap-0.5 p-0">
                      {c.items.map((it) => (
                        <li key={`${it.kind}-${it.slug}`}>
                          <MenuEntry item={it} newTab={data.newTab} onNavigate={close} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="m-0 px-2.5 text-[13px] text-grey-500">Coming soon.</p>
                  )}
                </div>
              ))}
              <div className="min-w-0 rounded-[16px] bg-grey-50 p-3" data-menu-column="tools">
                <p className="m-0 mb-1.5 text-[13px] font-semibold text-grey-500">Popular free tools</p>
                <ul className="m-0 grid list-none gap-0.5 p-0">
                  {data.popular.map((t) => (
                    <li key={t.href}>
                      <Link href={t.href} onClick={close} className="flex min-h-11 items-center gap-2 rounded-[10px] px-2 text-[13.5px] font-medium text-navy no-underline hover:bg-white hover:text-navy" data-menu-tool>
                        <Svg name={t.icon} size={16} className="flex-none text-grey-500" />
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={routes.freeTools} onClick={close} className="ui-link mt-1 min-h-11 px-2 text-[13.5px]" data-menu-all-tools>
                  See all {data.toolsCount} free tools
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-grey-200 bg-grey-50 px-6 py-4" data-menu-band>
              <div className="flex flex-wrap items-center gap-3">
                <p className="m-0 text-[13.5px] font-medium text-navy">{data.bandLeft}</p>
                <Link href={routes.freeResources} onClick={close} className="ui-btn ui-btn-primary ui-btn-sm min-h-11" data-menu-hub>
                  All free resources
                </Link>
              </div>
              <div className="grid justify-items-end gap-0.5 text-right">
                <Link href={routes.ukRules} onClick={close} className="ui-link min-h-11 text-[13.5px]" data-menu-rules>
                  {data.bandRight}
                </Link>
                {data.rulesLastChecked && <span className="text-[12px] text-grey-500">Rules last checked {data.rulesLastChecked}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Mobile: an accordion inside the mobile menu, collapsed by default, 44px rows, "All free resources" at the bottom. */
export function MobileResources({ data, onNavigate }: { data: HeaderResources; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-grey-200" data-mobile-resources>
      <button type="button" aria-expanded={open} aria-controls="mobile-resources" onClick={() => setOpen((v) => !v)} className="flex min-h-12 w-full cursor-pointer items-center justify-between border-none bg-transparent px-0 py-3 text-base font-semibold text-navy">
        Free resources
        <span className="flex size-10 items-center justify-center rounded-full bg-grey-100">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className={cn("transition-transform", open && "rotate-180")}>
            <path d="M6 9l6 6 6-6" fill="none" stroke="#14212B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      <div id="mobile-resources" hidden={!open} className="grid gap-3 pb-3">
        {data.columns
          .filter((c) => c.items.length)
          .map((c) => (
            <div key={c.key}>
              <p className="m-0 mb-1 text-[13px] font-semibold text-grey-500">{c.title}</p>
              <ul className="m-0 grid list-none gap-0.5 p-0">
                {c.items.map((it) => (
                  <li key={`${it.kind}-${it.slug}`}>
                    <MenuEntry item={it} newTab={data.newTab} onNavigate={onNavigate} mobile />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        <Link href={routes.freeResources} onClick={onNavigate} className="ui-btn ui-btn-primary w-full" data-mobile-hub>
          All free resources
        </Link>
      </div>
    </div>
  );
}
