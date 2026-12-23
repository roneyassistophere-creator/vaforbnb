"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { brand } from "@/config/brand";
import { isToolLive, toolBySlug } from "@/content/tools/catalog";
import { cn } from "@/lib/cn";
import { SearchIcon } from "@/components/ui/Icon";
import { nations, rules, statusKey, statusStyles, topics, type NationKey, type Rule, type TopicKey } from "../content";

const matchNation = (r: Rule, n: NationKey) =>
  n === "all" || r.n.includes("uk") || r.n.includes(n as Rule["n"][number]) || (n === "london" && r.n.includes("england"));

/** Filterable, expandable list of every rule. Hero links like #nation-scotland pre-select a nation. */
export function RulesExplorer() {
  const [nation, setNation] = useState<NationKey>("all");
  const [topic, setTopic] = useState<TopicKey>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<number, boolean>>({ 0: true });
  const [all, setAll] = useState(false);

  const [highlight, setHighlight] = useState<number | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash) return;

      // #<rule anchor>: clear filters, open that card, scroll to it and highlight it.
      const i = rules.findIndex((r) => r.anchor === hash || r.aliases?.includes(hash));
      if (i >= 0) {
        setNation("all");
        setTopic("all");
        setQuery("");
        setAll(false);
        setOpen({ [i]: true });
        setHighlight(i);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: "start" })),
        );
        clearTimeout(timer);
        timer = setTimeout(() => setHighlight(null), 2500);
        return;
      }

      // #nation-<key>: pre-select a nation.
      const m = hash.match(/^nation-(.+)$/);
      if (!m || !nations.some((n) => n.key === m[1])) return;
      setNation(m[1] as NationKey);
      setTopic("all");
      document.getElementById("rules")?.scrollIntoView();
    };
    read();
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("hashchange", read);
      clearTimeout(timer);
    };
  }, []);

  const q = query.toLowerCase().trim();
  const base = useMemo(
    () =>
      rules
        .map((r, i) => ({ ...r, i }))
        .filter((r) => matchNation(r, nation) && (!q || `${r.q} ${r.a} ${r.where}`.toLowerCase().includes(q))),
    [nation, q],
  );
  const list = base.filter((r) => topic === "all" || r.topic === topic);
  const isOpen = (i: number) => all || !!open[i];

  const toggle = (i: number) => {
    const current = isOpen(i);
    const nextOpen = all ? Object.fromEntries(list.map((x) => [x.i, true])) : { ...open };
    setAll(false);
    setOpen({ ...nextOpen, [i]: !current });
  };

  const nationLabel = nations.find((n) => n.key === nation)?.t;

  return (
    <>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="ui-eyebrow">All rules</p>
          <h2 className="ui-h2 m-0">
            Find the rules <span className="ui-accent">that apply to you</span>
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setAll((v) => !v);
            setOpen({});
          }}
          className="ui-btn ui-btn-sm ui-btn-secondary min-h-[44px] bg-white"
        >
          {all ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="flex flex-wrap items-start gap-10">
        {/* Filters */}
        <div className="grid w-full max-w-none gap-[26px] md:sticky transition-[top] duration-300 ease-out md:top-[calc(var(--hdr,0px)+1.5rem)] md:w-auto md:max-w-[280px] md:flex-[1_1_240px]">
          <label className="flex min-h-[52px] items-center gap-2.5 rounded-full bg-white px-5 ring-1 ring-grey-200 focus-within:ring-2 focus-within:ring-navy">
            <SearchIcon />
            <span className="sr-only-label">Search rules</span>
            <input
              type="search"
              placeholder="Search: gas, levy, EPC…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-[46px] min-w-0 flex-1 border-none bg-transparent text-[15px] text-navy outline-none placeholder:text-grey-400"
            />
          </label>
          <div>
            <p className="m-0 mb-3 text-[14px] font-semibold text-navy">Nation</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by nation">
              {nations.map((n) => {
                const on = nation === n.key;
                return (
                  <button
                    key={n.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setNation(n.key)}
                    className={cn(
                      "min-h-10 cursor-pointer rounded-full px-4 text-[13px] font-semibold transition-colors",
                      on ? "bg-navy text-white" : "bg-white text-navy hover:bg-grey-100",
                    )}
                  >
                    {n.t}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="m-0 mb-3 text-[14px] font-semibold text-navy">Topic</p>
            <div className="grid gap-0.5" role="group" aria-label="Filter by topic">
              {topics.map((t) => {
                const on = topic === t.key;
                const c = t.key === "all" ? base.length : base.filter((r) => r.topic === t.key).length;
                return (
                  <button
                    key={t.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setTopic(t.key)}
                    className={cn(
                      "flex min-h-[42px] cursor-pointer items-center justify-between rounded-[12px] border-none px-3.5 text-left text-[14px] text-navy transition-colors",
                      on ? "bg-white font-semibold shadow-[0_2px_10px_rgba(20,33,43,0.06)]" : "bg-transparent font-medium hover:bg-white/60",
                    )}
                  >
                    {t.t}
                    <span className="text-[12px] text-grey-500">{c}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="m-0 mb-3 text-[14px] font-semibold text-navy">Status key</p>
            <div className="grid gap-2.5 text-[13px] text-grey-500">
              {statusKey.map((k) => (
                <span key={k.kind} className="flex items-center gap-2.5">
                  <span className="rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ring-1 ring-grey-200" style={{ background: statusStyles[k.kind].bg, color: statusStyles[k.kind].fg }}>
                    {k.t}
                  </span>
                  {k.d}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* List */}
        <div className="min-w-0 flex-[999_1_560px]">
          <p className="m-0 mb-3 text-[14px] text-grey-500" aria-live="polite">
            {list.length} {list.length === 1 ? "rule" : "rules"}
            {nation === "all" ? "" : ` for ${nationLabel}`}
          </p>
          <div className="overflow-hidden rounded-[24px] bg-white px-2 md:px-4">
            {list.map((r) => {
              const o = isOpen(r.i);
              const st = statusStyles[r.kind];
              return (
                <article
                  key={r.i}
                  id={r.anchor}
                  className={cn(
                    "scroll-mt-24 border-b border-grey-100 transition-[background-color,box-shadow] duration-700 last:border-b-0",
                    highlight === r.i && "rounded-[16px] bg-grey-50 shadow-[0_0_0_3px_#F0595A]",
                  )}
                >
                  {r.aliases?.map((a) => (
                    <span key={a} id={a} className="block scroll-mt-24" aria-hidden="true" />
                  ))}
                  <h3 className="m-0">
                    <button
                      type="button"
                      aria-expanded={o}
                      aria-controls={`rule-${r.i}`}
                      onClick={() => toggle(r.i)}
                      className="flex w-full cursor-pointer items-start gap-4 border-none bg-transparent px-3 py-5 text-left text-navy"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="mb-2.5 block text-[17px] leading-[1.4] font-semibold tracking-[-0.01em]">{r.q}</span>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ring-1 ring-grey-200" style={{ background: st.bg, color: st.fg }}>
                            {r.status}
                          </span>
                          <span className="text-[13px] font-normal text-grey-500">{r.where}</span>
                        </span>
                      </span>
                      <span className={cn("flex size-8 flex-none items-center justify-center rounded-full text-lg", o ? "bg-navy text-white" : "bg-grey-100 text-navy")}>
                        {o ? "−" : "+"}
                      </span>
                    </button>
                  </h3>
                  <div id={`rule-${r.i}`} hidden={!o} className="px-3 pt-0 pb-7 md:pr-[60px]">
                    <p className="m-0 mb-5 text-[16px] leading-[1.7] text-grey-700">{r.a}</p>
                    {r.todo.length > 0 && (
                      <div className="mb-5 rounded-[18px] bg-grey-50 px-5 py-4">
                        <p className="m-0 mb-2 text-[14px] font-semibold text-navy">What to do</p>
                        {r.todo.map((t) => (
                          <p key={t} className="m-0 flex gap-2.5 py-1 text-[15px] leading-[1.55] text-navy">
                            <span className="font-bold text-pink" aria-hidden="true">›</span>
                            <span>{t}</span>
                          </p>
                        ))}
                      </div>
                    )}
                    {r.tool && isToolLive(r.tool) && (
                      <Link href={toolBySlug(r.tool)!.href! + (r.toolQuery ?? "")} className="ui-btn ui-btn-sm ui-btn-primary mb-5">
                        {r.toolLabel ?? "Check if you qualify"}
                      </Link>
                    )}
                    <p className="m-0 text-[12.5px] leading-[1.6] text-grey-500">
                      Source: {r.src} · Last checked {brand.content.rulesLastCheckedShort}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
          {list.length === 0 && <p className="py-10 text-[15px] text-grey-500">No rules match. Try another word, or clear the filters.</p>}
        </div>
      </div>
    </>
  );
}
