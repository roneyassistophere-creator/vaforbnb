"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { InfoBadge } from "@/components/tools/Badges";
import { PagesText, PageView } from "@/components/tools/print/PageView";
import { PropertyPicker } from "@/components/tools/PropertyPicker";
import { isLive, toolById, toolLink } from "@/content/tools/catalog";
import { photoKeyPrefix, storageKey, toolSlug } from "@/content/tools/welcomeGuideId";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { deviceStorage } from "@/lib/tools/deviceStorage";
import { downloadText } from "@/lib/tools/download";
import type { Figures } from "@/lib/tools/figures";
import { makeHandoff, readHandoffData, writeHandoff } from "@/lib/tools/handoff";
import type { Doc } from "@/lib/tools/print-layout";
import {
  activeSections,
  buildGuide,
  codeIssues,
  defaultData,
  defaultSettings,
  duplicateGuide,
  exportReady,
  fixAllCodes,
  guideHandoffData,
  guideIssues,
  guideStrength,
  guideText,
  importShared,
  mergeData,
  mergeSettings,
  moveSection,
  newGuideId,
  parseProject,
  placeSection,
  projectFile,
  questionsAnswered,
  readContent,
  sectionComplete,
  setPath,
  setSectionOn,
  strengthBand,
  whatThisMeans,
  type GuideData,
  type GuideRec,
  type ImportSource,
  type SectionId,
  type Settings,
} from "@/lib/tools/welcome-guide";
import { guideLook, sectionPages } from "@/lib/tools/welcome-guide/layout";
import { downloadPdf, layoutFor, prepareCoverPhoto, type OutputKind } from "./exports";
import { SectionForm } from "./SectionForms";

const SOURCES = [
  { kind: "house-rules", label: "House rules" },
  { kind: "listing-text", label: "Description" },
  { kind: "my-property", label: "My property" },
];
const OUTPUTS: { kind: OutputKind; label: string; hint: string }[] = [
  { kind: "print", label: "Printable guide (PDF)", hint: "To leave in the property." },
  { kind: "phone", label: "Phone-friendly guide (PDF)", hint: "To send before arrival." },
  { kind: "quick", label: "Quick facts card (PDF)", hint: "To frame or stick inside a cupboard." },
  { kind: "wifi", label: "Wi-Fi card with QR code (PDF)", hint: "Guests scan to join." },
];
const PREVIEW_LABEL: Record<OutputKind, string> = { print: "Guide", phone: "Phone version", quick: "Quick facts", wifi: "Wi-Fi card" };
const anyData = (x: unknown) => (x && typeof x === "object" ? x : null);
const firstGuide = (c: ReturnType<typeof readContent>): GuideRec => ({ id: "main", name: "My property", data: defaultData(c), settings: defaultSettings(c), photo: null });

function Box({ title, children, id, aside }: { title: string; children: ReactNode; id: string; aside?: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} className="grid min-w-0 content-start gap-4 rounded-[20px] border border-line bg-white p-4 md:p-5" data-box={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={`${id}-h`} className="m-0 text-[18px] font-extrabold">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function GuideTool({ figures }: { figures: Figures }) {
  const c = useMemo(() => readContent(figures), [figures]);
  const [guides, setGuides] = useState<GuideRec[]>(() => [firstGuide(c)]);
  const [activeId, setActiveId] = useState("main");
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [selected, setSelected] = useState<SectionId>("cover");
  const [view, setView] = useState<"list" | "form" | "preview">("list");
  const [preview, setPreview] = useState<OutputKind>("print");
  const [doc, setDoc] = useState<Doc | null>(null);
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [textMode, setTextMode] = useState(false);
  const [found, setFound] = useState<(ImportSource & { label: string })[]>([]);
  const [choose, setChoose] = useState<string[] | null>(null);
  const [notice, setNotice] = useState<{ text: string; prev: GuideData } | null>(null);
  const [inKit, setInKit] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [drag, setDrag] = useState<SectionId | null>(null);
  const [boxW, setBoxW] = useState(360);
  const boxRef = useRef<HTMLDivElement>(null);
  const done = useRef(new Set<string>());
  const band = useRef("");

  const g = guides.find((x) => x.id === activeId) ?? guides[0];
  const d = g.data;
  const s = g.settings;
  const update = (patch: Partial<GuideRec>) => setGuides((gs) => gs.map((x) => (x.id === g.id ? { ...x, ...patch } : x)));
  const set = (path: string, value: unknown) => update({ data: setPath(d, path, value) });
  const setS = (patch: Partial<Settings>) => update({ settings: { ...s, ...patch } });

  // Read the device once (and the kit flag, and what other tools shared).
  useEffect(() => {
    const saved = deviceStorage.read<{ activeId?: string; guides?: { id: string; name: string; data: unknown; settings: unknown }[] }>(storageKey);
    const list: GuideRec[] = (saved?.guides ?? [])
      .filter((x) => x && typeof x.id === "string")
      .map((x) => ({ id: x.id, name: typeof x.name === "string" ? x.name : "My property", data: mergeData(c, x.data), settings: mergeSettings(c, x.settings), photo: deviceStorage.read<string>(photoKeyPrefix + x.id) }));
    const kit = new URLSearchParams(window.location.search).get("kit") === "new-host";
    const shared = SOURCES.flatMap((src) => {
      const h = readHandoffData(src.kind, anyData);
      return h ? [{ kind: src.kind, source: h.source, data: h.data, label: src.label }] : [];
    });
    let next = list.length ? list : [firstGuide(c)];
    const active = saved?.activeId && next.some((x) => x.id === saved.activeId) ? saved.activeId : next[0].id;
    let importedText = "";
    if (kit) {
      const hr = shared.find((x) => x.kind === "house-rules");
      if (hr) {
        const cur = next.find((x) => x.id === active)!;
        const r = importShared([hr], cur.data, c);
        if (r.imported.length) {
          next = next.map((x) => (x.id === active ? { ...x, data: r.data } : x));
          importedText = "House rules imported from the House rules generator.";
          track("import_used", toolSlug, { type: "house-rules" });
        }
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the device once after mount
    setGuides(next);
    setActiveId(active);
    setInKit(kit);
    setFound(kit ? shared.filter((x) => x.kind !== "house-rules") : shared);
    if (importedText) setNotice({ text: importedText, prev: (list.length ? list : [firstGuide(c)]).find((x) => x.id === active)!.data });
    setReady(true);
    track("tool_opened", toolSlug);
    if (kit) track("kit_started", toolSlug, { type: "new-host" });
  }, [c]);

  // Save on the device; share Wi-Fi, times and parking for the Guest message generator.
  useEffect(() => {
    if (!ready) return;
    const ok = deviceStorage.write(storageKey, { v: 1, activeId, guides: guides.map((x) => ({ id: x.id, name: x.name, data: x.data, settings: x.settings })) });
    for (const x of guides) {
      if (x.photo) deviceStorage.write(photoKeyPrefix + x.id, x.photo);
      else deviceStorage.remove(photoKeyPrefix + x.id);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStorageOk(ok);
    if (d.cover.propertyName.trim()) writeHandoff(makeHandoff("welcome-guide", toolSlug, guideHandoffData(d)));
  }, [ready, guides, activeId, d]);

  // Lay out the preview (debounced) with the PDF's own metrics.
  useEffect(() => {
    if (!ready) return;
    let live = true;
    const t = setTimeout(() => {
      layoutFor(preview, d, s, c, g.photo).then((x) => {
        if (!live) return;
        setDoc(x);
        setPage((p) => Math.min(p, x.pages.length - 1));
      });
    }, 180);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [ready, preview, d, s, c, g.photo]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setBoxW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view, ready]);

  const sections = buildGuide(d, s, c);
  const export_ = exportReady(d);
  const codes = codeIssues(d, c);
  const issues = guideIssues(d, s, c);
  const blockingWords = issues.filter((i) => i.severity === "blocking");
  const strength = guideStrength(d, c.weights);
  const qs = questionsAnswered(d, c.questions);
  const canExport = export_.ready && !codes.length && !blockingWords.length;
  const look = guideLook(s, c);
  const on = new Set(activeSections(s, c));
  const pagesAt = doc && preview === "print" ? sectionPages(doc, sections) : {};

  useEffect(() => {
    if (!ready) return;
    for (const sec of c.sections) {
      if (sectionComplete(sec.id, d) && !done.current.has(sec.id)) {
        done.current.add(sec.id);
        track("section_completed", toolSlug, { type: sec.id });
      }
    }
    const b = strengthBand(strength.percent);
    if (b !== band.current) {
      band.current = b;
      track("guide_strength_band", toolSlug, { band: b });
    }
  }, [ready, d, c.sections, strength.percent]);

  const goTo = (section: SectionId, field: string) => {
    setSelected(section);
    setView("form");
    if (!on.has(section)) setS(setSectionOn(s, section, true, c));
    setTimeout(() => {
      const el = document.getElementById(`wg-${field}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLElement | null)?.focus();
    }, 60);
  };

  const runImport = (kinds: string[]) => {
    const src = found.filter((x) => kinds.includes(x.kind));
    const r = importShared(src, d, c);
    setChoose(null);
    setFound((f) => f.filter((x) => !kinds.includes(x.kind)));
    if (!r.imported.length) {
      setMsg("Nothing new to import: we kept everything you'd already filled in.");
      return;
    }
    setNotice({ text: `Imported from ${r.imported.map((i) => `the ${i.tool}`).join(" and ")}.`, prev: d });
    update({ data: r.data });
    for (const i of r.imported) track("import_used", toolSlug, { type: i.kind, count: i.fields.length });
  };

  const download = async (kind: OutputKind) => {
    if (!canExport) return;
    setBusy(kind);
    try {
      await downloadPdf(kind, d, s, c, g.photo);
      track("file_downloaded", toolSlug, { type: kind });
      if (inKit) track("kit_step_completed", toolSlug, { type: "new-host" });
    } finally {
      setBusy("");
    }
  };

  const onPhoto = async (file: File | null) => {
    setPhotoError("");
    if (!file) {
      update({ photo: null, data: setPath(d, "cover.photo", false) });
      return;
    }
    try {
      const size = s.pageSize === "A4" ? { w: 595.28, h: 841.89 * 0.52 } : { w: 419.53, h: 595.28 * 0.52 };
      const photo = await prepareCoverPhoto(file, size.w / size.h);
      update({ photo, data: setPath(d, "cover.photo", true) });
    } catch (e) {
      setPhotoError((e as Error).message);
    }
  };

  const openProject = async (file: File | null) => {
    if (!file) return;
    try {
      const list = parseProject(await file.text(), c);
      setGuides((gs) => [...gs.filter((x) => !list.some((y) => y.id === x.id)), ...list]);
      setActiveId(list[0].id);
      setMsg(`Opened ${list.length} ${list.length === 1 ? "guide" : "guides"} from the project file.`);
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  const kitNext = toolById("certificate-reminders");
  const order = s.order;
  const sectionDef = (id: SectionId) => c.sections.find((x) => x.id === id)!;
  const title = (id: SectionId) => (id.startsWith("custom") ? d.custom[Number(id.slice(6)) - 1]?.title.trim() || sectionDef(id).title : sectionDef(id).title);

  const sectionsList = (
    <ol className="m-0 grid list-none gap-1 p-0" aria-label="Guide sections" data-sections>
      {order.map((id, i) => {
        const def = sectionDef(id);
        const isOn = on.has(id);
        const complete = sectionComplete(id, d);
        return (
          <li
            key={id}
            draggable={!def.fixed}
            onDragStart={() => setDrag(id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (drag) setS(placeSection(s, drag, id, c));
              setDrag(null);
            }}
            className={cn("flex min-w-0 items-center gap-1 rounded-[12px] border border-transparent px-1", selected === id && "border-violet bg-violet-50", !isOn && "opacity-60")}
            data-section={id}
            data-on={isOn ? "" : undefined}
          >
            <span aria-hidden="true" className={cn("grid size-6 flex-none place-items-center rounded-full text-[12px] font-extrabold", complete ? "bg-green-100 text-green" : "bg-fog text-muted")}>
              {complete ? "✓" : i + 1}
            </span>
            <button
              type="button"
              className="min-h-11 min-w-0 flex-1 py-1 text-left text-sm leading-tight font-bold"
              onClick={() => {
                setSelected(id);
                setView("form");
                if (doc && pagesAt[id] !== undefined) setPage(pagesAt[id]);
              }}
              aria-current={selected === id ? "true" : undefined}
              data-open-section={id}
            >
              {title(id)}
              <span className="sr-only-label">{complete ? " (complete)" : ""}</span>
              {def.locked && <span className="ml-1.5 inline-block rounded-md bg-coral-50 px-1.5 py-[1px] text-[10px] font-extrabold text-brand">ALWAYS ON</span>}
            </button>
            {!def.fixed && (
              <>
                <button type="button" className="grid min-h-11 min-w-9 place-items-center rounded-[8px] text-muted hover:bg-fog disabled:opacity-30" aria-label={`Move ${title(id)} up`} disabled={i <= 1} onClick={() => setS(moveSection(s, id, -1, c))} data-move-up={id}>
                  ↑
                </button>
                <button type="button" className="grid min-h-11 min-w-9 place-items-center rounded-[8px] text-muted hover:bg-fog disabled:opacity-30" aria-label={`Move ${title(id)} down`} disabled={i === order.length - 1} onClick={() => setS(moveSection(s, id, 1, c))} data-move-down={id}>
                  ↓
                </button>
              </>
            )}
            {!def.locked && !def.fixed ? (
              <label className="grid min-h-11 min-w-11 place-items-center">
                <span className="sr-only-label">Include {title(id)}</span>
                <input type="checkbox" role="switch" className="size-5 accent-ink" checked={isOn} onChange={(e) => setS(setSectionOn(s, id, e.target.checked, c))} data-toggle={id} />
              </label>
            ) : (
              <span className="min-w-11" />
            )}
          </li>
        );
      })}
    </ol>
  );

  const pageW = Math.max(220, Math.min(boxW, 400 * zoom));

  const previewBox = (
    <div className="grid min-w-0 gap-3" data-preview>
      <div role="tablist" aria-label="Preview" className="flex flex-wrap gap-1.5">
        {(Object.keys(PREVIEW_LABEL) as OutputKind[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={preview === k} onClick={() => setPreview(k)} className={cn("min-h-11 rounded-[10px] px-3 text-[13px] font-bold", preview === k ? "bg-ink text-white" : "bg-fog")} data-preview-kind={k}>
            {PREVIEW_LABEL[k]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line disabled:opacity-40" aria-label="Previous page" disabled={!doc || page === 0} onClick={() => setPage((p) => p - 1)} data-prev-page>
          ‹
        </button>
        <span className="font-bold" data-page-count aria-live="polite">
          {doc ? `Page ${page + 1} of ${doc.pages.length}` : "Preparing preview…"}
        </span>
        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line disabled:opacity-40" aria-label="Next page" disabled={!doc || page >= doc.pages.length - 1} onClick={() => setPage((p) => p + 1)} data-next-page>
          ›
        </button>
        <span className="ml-auto flex items-center gap-1">
          <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}>
            −
          </button>
          <span className="w-11 text-center text-[13px]">{Math.round(zoom * 100)}%</span>
          <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))}>
            +
          </button>
        </span>
        <label className="flex min-h-11 items-center gap-2 text-[13px] font-bold">
          <input type="checkbox" className="size-5 accent-ink" checked={textMode} onChange={(e) => setTextMode(e.target.checked)} data-text-toggle />
          Text mode
        </label>
      </div>
      <div ref={boxRef} className="min-w-0 overflow-x-auto rounded-[14px] bg-fog p-3">
        {doc ? textMode ? <PagesText doc={doc} /> : <div className="mx-auto w-fit">{doc.pages[page] && <PageView doc={doc} page={doc.pages[page]} width={pageW - 24} label={`${PREVIEW_LABEL[preview]}, page ${page + 1} of ${doc.pages.length}`} />}</div> : <p className="m-0 p-6 text-center text-sm text-muted">Preparing preview…</p>}
      </div>
      {look.note && (
        <p className="m-0 text-[13px] font-bold text-amber" data-contrast-note>
          {look.note}
        </p>
      )}
    </div>
  );

  const progress = (
    <div className="grid gap-3 rounded-[20px] border border-line bg-white p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:p-5" data-progress>
      <div className="grid gap-2">
        <p className="m-0 flex items-baseline justify-between text-sm font-bold">
          <span>Guide strength</span>
          <span className="text-[22px] font-extrabold text-violet" data-strength>
            {strength.percent}%
          </span>
        </p>
        <div className="h-2.5 rounded-full bg-fog" role="progressbar" aria-valuenow={strength.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Guide strength">
          <div className="h-2.5 rounded-full bg-violet transition-all" style={{ width: `${strength.percent}%` }} />
        </div>
        {strength.missing.length > 0 && (
          <p className="m-0 text-[13px] text-ink-copy">
            To add:{" "}
            {strength.missing.slice(0, 4).map((m, i) => (
              <span key={m.id}>
                {i > 0 && ", "}
                <button type="button" className="min-h-11 font-bold underline" onClick={() => goTo(m.fix.section as SectionId, m.fix.field)}>
                  {m.label.toLowerCase()}
                </button>
              </span>
            ))}
            {strength.missing.length > 4 ? ` and ${strength.missing.length - 4} more` : ""}
          </p>
        )}
      </div>
      <details className="group" data-questions>
        <summary className="flex min-h-11 cursor-pointer list-none items-baseline justify-between text-sm font-bold [&::-webkit-details-marker]:hidden">
          <span>Questions answered</span>
          <span>
            <span className="text-[22px] font-extrabold text-violet" data-questions-count>
              {qs.count} of {qs.total}
            </span>{" "}
            <span aria-hidden="true">▾</span>
          </span>
        </summary>
        <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-sm">
          {c.questions.map((q) => {
            const ok = qs.answered.includes(q);
            return (
              <li key={q.id} className="flex items-center gap-2" data-question={q.id} data-answered={ok ? "" : undefined}>
                <span aria-hidden="true" className={ok ? "text-green" : "text-muted"}>
                  {ok ? "✓" : "○"}
                </span>
                <span className="flex-1">{q.q}</span>
                {!ok && (
                  <button type="button" className="min-h-11 text-[13px] font-bold underline" onClick={() => goTo(q.fix.section as SectionId, q.fix.field)} data-fix-question={q.id}>
                    Fix
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );

  const blockers = (
    <div className="grid gap-2" data-blockers>
      {export_.missing.length > 0 && (
        <div className="rounded-[14px] bg-amber-25 p-3 text-sm" data-missing>
          <p className="m-0 mb-1 font-bold">Needed before you can download:</p>
          <ul className="m-0 grid list-none gap-0.5 p-0">
            {export_.missing.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-2" data-missing-item={m.id}>
                <span aria-hidden="true">•</span> {m.label}
                <button type="button" className="min-h-11 font-bold underline" onClick={() => goTo(m.section, m.field)}>
                  Go to
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {codes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-[14px] bg-coral-50 p-3 text-sm" data-codes-blocking>
          <span>
            <span aria-hidden="true" className="font-extrabold text-brand">
              ✕{" "}
            </span>
            {c.checks.codeMessage} Found in: {[...new Set(codes.map((x) => title(x.section)))].join(", ")}.
          </span>
          <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => update({ data: fixAllCodes(d, c) })} data-fix-all-codes>
            Replace with “{c.checks.codeReplacement}”
          </button>
        </div>
      )}
      {blockingWords.length > 0 && (
        <p className="m-0 rounded-[14px] bg-coral-50 p-3 text-sm">
          ✕ {blockingWords[0].message} Found in: {[...new Set(blockingWords.map((x) => title(x.section)))].join(", ")}.
        </p>
      )}
      {issues
        .filter((i) => i.severity !== "blocking")
        .slice(0, 4)
        .map((i, n) => (
          <p key={n} className="m-0 rounded-[14px] bg-amber-25 px-3 py-2 text-[13px]">
            ⚠ {i.message} ({title(i.section)})
          </p>
        ))}
    </div>
  );

  return (
    <div className="grid gap-6" data-tool={toolSlug} data-ready={ready ? "" : undefined}>
      {inKit && (
        <div className="flex flex-wrap gap-2">
          <InfoBadge dot="#F0595A">
            <span data-kit-badge>New host kit · step 4</span>
          </InfoBadge>
        </div>
      )}

      {/* Import banner */}
      {found.length > 0 && (
        <div className="grid gap-3 rounded-[18px] border border-violet bg-violet-25 p-4" data-import-banner>
          <p className="m-0 text-[15px] font-bold">We found details from your {found.map((f) => f.label).join(" / ")}. Import them?</p>
          {choose && (
            <div className="flex flex-wrap gap-3">
              {found.map((f) => (
                <label key={f.kind} className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" className="size-5 accent-ink" checked={choose.includes(f.kind)} onChange={(e) => setChoose(e.target.checked ? [...choose, f.kind] : choose.filter((k) => k !== f.kind))} />
                  {f.label}
                </label>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {choose ? (
              <button type="button" className="btn btn-coral min-h-11 px-4" onClick={() => runImport(choose)} disabled={!choose.length}>
                Import selected
              </button>
            ) : (
              <>
                <button type="button" className="btn btn-coral min-h-11 px-4" onClick={() => runImport(found.map((f) => f.kind))} data-import-all>
                  Import all
                </button>
                <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => setChoose(found.map((f) => f.kind))}>
                  Choose
                </button>
              </>
            )}
            <button type="button" className="min-h-11 px-2 text-sm font-bold underline" onClick={() => setFound([])}>
              Dismiss
            </button>
          </div>
          <p className="m-0 text-[12px] text-muted">We only fill what you haven&apos;t filled yet. Nothing leaves your device.</p>
        </div>
      )}
      {notice && (
        <p className="m-0 flex flex-wrap items-center gap-3 rounded-[12px] bg-green-25 px-4 py-2 text-sm" role="status" data-imported>
          {notice.text}
          <button
            type="button"
            className="min-h-11 font-bold underline"
            onClick={() => {
              update({ data: notice.prev });
              setNotice(null);
            }}
          >
            Undo import
          </button>
        </p>
      )}

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <PropertyPicker
          properties={guides.map((x) => ({ id: x.id, name: x.name }))}
          activeId={g.id}
          onSelect={setActiveId}
          onAdd={(name) => {
            const x = { ...firstGuide(c), id: newGuideId(), name: name.trim() || "New property" };
            setGuides((gs) => [...gs, x]);
            setActiveId(x.id);
          }}
          onRename={(name) => update({ name: name.trim() || g.name })}
          onDelete={() => {
            const rest = guides.filter((x) => x.id !== g.id);
            const next = rest.length ? rest : [firstGuide(c)];
            setGuides(next);
            setActiveId(next[0].id);
          }}
          deleteText={`Delete the guide for “${g.name}” from this device?`}
          className="max-w-[420px]"
        />
        <button
          type="button"
          className="btn btn-outline min-h-11 px-4"
          onClick={() => {
            const copy = duplicateGuide(g);
            setGuides((gs) => [...gs, copy]);
            setActiveId(copy.id);
            setMsg(`Made “${copy.name}”. Changes to it won't affect the original.`);
          }}
          data-duplicate
        >
          Duplicate guide
        </button>
      </div>

      {progress}

      {/* Mobile: list → form → preview. */}
      <div className="flex gap-2 md:hidden" data-mobile-nav>
        {(
          [
            ["list", "Sections"],
            ["form", "Edit"],
            ["preview", "Preview"],
          ] as const
        ).map(([v, label]) => (
          <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={cn("min-h-11 flex-1 rounded-[10px] text-sm font-bold", view === v ? "bg-ink text-white" : "bg-fog")} data-view={v}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-[minmax(270px,310px)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className={cn("min-w-0 md:max-lg:hidden", view !== "list" && "max-md:hidden")}>
          <Box title="Sections" id="sections">
            {sectionsList}
            <p className="m-0 text-[12px] text-muted">Drag, or use the arrows, to reorder. The switch includes or leaves out a section.</p>
          </Box>
        </div>
        <div className={cn("min-w-0", view !== "form" && "max-md:hidden")}>
          <Box
            title={title(selected)}
            id="form"
            aside={
              <button type="button" className="min-h-11 text-sm font-bold underline md:hidden" onClick={() => setView("list")}>
                ← All sections
              </button>
            }
          >
            <label className="hidden gap-1.5 text-sm font-bold md:max-lg:grid">
              Section
              <select className="field min-h-12" value={selected} onChange={(e) => setSelected(e.target.value as SectionId)} data-section-select>
                {order.map((id) => (
                  <option key={id} value={id}>
                    {title(id)}
                    {on.has(id) ? "" : " (left out)"}
                  </option>
                ))}
              </select>
            </label>
            {!on.has(selected) && <p className="m-0 rounded-[10px] bg-fog px-3 py-2 text-[13px]">This section is left out of the guide. Switch it on in the sections list to include it.</p>}
            <SectionForm id={selected} d={d} set={set} c={c} photo={g.photo} onPhoto={onPhoto} photoError={photoError} />
            <button type="button" className="btn btn-coral min-h-12 md:hidden" onClick={() => setView("preview")}>
              Preview
            </button>
          </Box>
        </div>
        <div className={cn("min-w-0 md:col-start-2 md:row-start-1 lg:col-start-3 lg:sticky lg:top-4", view !== "preview" && "max-md:hidden")}>
          <Box title="Preview" id="preview">
            {previewBox}
          </Box>
        </div>
      </div>

      {/* Design options */}
      <Box title="Design" id="design">
        <div className="grid gap-4 md:grid-cols-3">
          <fieldset className="m-0 border-none p-0">
            <legend className="mb-2 p-0 text-sm font-bold">Page size</legend>
            <div className="flex gap-2">
              {(["A5", "A4"] as const).map((x) => (
                <label key={x} className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line px-4 text-sm font-semibold has-checked:border-ink has-checked:bg-sand">
                  <input type="radio" name="wg-size" className="size-4 accent-ink" checked={s.pageSize === x} onChange={() => setS({ pageSize: x })} data-size={x} />
                  {x}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="m-0 border-none p-0">
            <legend className="mb-2 p-0 text-sm font-bold">Style</legend>
            <div className="flex flex-wrap gap-2">
              {c.themes.map((t) => (
                <label key={t.id} className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line px-4 text-sm font-semibold has-checked:border-ink has-checked:bg-sand">
                  <input type="radio" name="wg-style" className="size-4 accent-ink" checked={s.style === t.id} onChange={() => setS({ style: t.id })} data-style={t.id} />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="m-0 border-none p-0">
            <legend className="mb-2 p-0 text-sm font-bold">Accent colour</legend>
            <div className="flex flex-wrap items-center gap-2">
              {c.swatches.map((hex) => (
                <label key={hex} className="grid size-11 cursor-pointer place-items-center rounded-full border-2 border-transparent has-checked:border-ink">
                  <span className="sr-only-label">Colour {hex}</span>
                  <input type="radio" name="wg-accent" className="sr-only-label" checked={s.accent.toUpperCase() === hex.toUpperCase()} onChange={() => setS({ accent: hex })} />
                  <span className="size-8 rounded-full" style={{ background: hex }} aria-hidden="true" />
                </label>
              ))}
              <label className="flex min-h-11 items-center gap-2 text-sm">
                Custom
                <input type="color" className="h-11 w-14 cursor-pointer rounded-[8px] border border-line" value={/^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : "#5B3FA0"} onChange={(e) => setS({ accent: e.target.value })} aria-label="Custom accent colour" data-custom-accent />
              </label>
            </div>
          </fieldset>
        </div>
        <div className="flex flex-wrap gap-x-6">
          <label className="flex min-h-11 items-center gap-2.5 text-sm font-bold">
            <input type="checkbox" className="size-5 accent-ink" checked={s.newPage} onChange={(e) => setS({ newPage: e.target.checked })} data-new-page />
            Start each section on a new page
          </label>
          <label className="flex min-h-11 items-center gap-2.5 text-sm font-bold">
            <input type="checkbox" className="size-5 accent-ink" checked={s.coverPhoto} onChange={(e) => setS({ coverPhoto: e.target.checked })} />
            Cover photo
          </label>
          <label className="flex min-h-11 items-center gap-2.5 text-sm font-bold">
            <input type="checkbox" className="size-5 accent-ink" checked={s.footer} onChange={(e) => setS({ footer: e.target.checked })} />
            Small “Prepared with VA for BnB” footer
          </label>
        </div>
      </Box>

      {/* Downloads */}
      <Box title="Download your guide" id="downloads">
        {blockers}
        <div className="grid gap-3 sm:grid-cols-2">
          {OUTPUTS.map((o) => (
            <div key={o.kind} className="grid gap-1">
              <button type="button" className="btn btn-coral min-h-12 disabled:cursor-not-allowed disabled:opacity-50" disabled={!canExport || !!busy} onClick={() => download(o.kind)} data-download={o.kind}>
                {busy === o.kind ? "Making your PDF…" : o.label}
              </button>
              <span className="text-[12px] text-muted">{o.hint}</span>
            </div>
          ))}
        </div>
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Phone version: leave out sections</summary>
          <div className="flex flex-wrap gap-x-4">
            {activeSections(s, c)
              .filter((id) => id !== "cover")
              .map((id) => (
                <label key={id} className="flex min-h-11 items-center gap-2 text-sm">
                  <input type="checkbox" className="size-5 accent-ink" checked={s.phoneLeaveOut.includes(id)} onChange={(e) => setS({ phoneLeaveOut: e.target.checked ? [...s.phoneLeaveOut, id] : s.phoneLeaveOut.filter((x) => x !== id) })} data-leave-out={id} />
                  Leave out {title(id)}
                  {id === "safety" ? " (numbers and address stay)" : ""}
                </label>
              ))}
          </div>
        </details>
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <button
            type="button"
            className="btn btn-outline min-h-11 px-4"
            disabled={!!codes.length}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(guideText(sections));
                setMsg("Guide text copied.");
                track("copied", toolSlug, { type: "guide-text" });
              } catch {
                setMsg("Copy didn't work in this browser.");
              }
            }}
            data-copy-text
          >
            Copy text
          </button>
          <button
            type="button"
            className="btn btn-outline min-h-11 px-4"
            onClick={() => {
              downloadText("welcome-guide-project.json", projectFile(guides), "application/json");
              track("file_downloaded", toolSlug, { type: "project" });
            }}
            data-project-save
          >
            Download project file
          </button>
          <label className="btn btn-outline min-h-11 cursor-pointer px-4">
            Open project file
            <input type="file" accept="application/json,.json" className="sr-only-label" onChange={(e) => openProject(e.target.files?.[0] ?? null)} data-project-open />
          </label>
          <button
            type="button"
            className="min-h-11 px-2 text-sm font-bold underline"
            onClick={() => {
              if (!window.confirm("Clear every guide and photo from this device?")) return;
              deviceStorage.remove(storageKey);
              for (const x of guides) deviceStorage.remove(photoKeyPrefix + x.id);
              const x = firstGuide(c);
              setGuides([x]);
              setActiveId(x.id);
            }}
          >
            Clear my data
          </button>
        </div>
        {msg && (
          <p className="m-0 text-sm font-bold" role="status">
            {msg}
          </p>
        )}
        <p className={cn("m-0 text-[13px]", storageOk ? "text-muted" : "font-bold text-brand")}>{storageOk ? "Saved on this device only. Nothing is uploaded." : "This browser isn't saving data (or the photo is too large to keep). Download the project file to keep your guide."}</p>
      </Box>

      <div className="grid gap-1 rounded-[16px] border border-line bg-white p-4 text-[15px]" data-what>
        <b>What this means</b>
        <span>{whatThisMeans(d, c)}</span>
      </div>

      {inKit && kitNext ? (
        <a href={`${toolLink(kitNext)}${isLive(kitNext) ? "?kit=new-host" : ""}`} className="grid gap-1 rounded-[20px] bg-ink p-6 text-white no-underline hover:text-white" data-next-step="kit" onClick={() => track("next_step_clicked", toolSlug, { type: "kit" })}>
          <span className="text-[13px] font-bold tracking-[0.6px] text-coral-200 uppercase">New host kit · step 5 of 5</span>
          <span className="text-[20px] font-extrabold" data-kit-next-title>
            Next in your kit: Certificate reminders →
          </span>
          <span className="text-sm opacity-85">Keep your gas, electrical and fire certificates in date, with reminders on your device.</span>
        </a>
      ) : (
        <div className="grid gap-3 rounded-[20px] bg-ink p-6 text-white" data-next-step="service">
          <Link href="/services/guest-communication" className="grid gap-1 text-white no-underline hover:text-white" onClick={() => track("next_step_clicked", toolSlug, { type: "guest-communication" })}>
            <span className="text-[13px] font-bold tracking-[0.6px] text-coral-200 uppercase">Next step</span>
            <span className="text-[20px] font-extrabold">Want guests looked after for you? Guest communication →</span>
            <span className="text-sm opacity-85">Our team replies to your guests Mon–Sat, 8am–8pm UK.</span>
          </Link>
        </div>
      )}

      {/* Mobile sticky bar */}
      <div className="sticky bottom-0 z-20 -mx-4 flex items-center gap-2 border-t border-line bg-white/95 px-4 py-2 backdrop-blur md:hidden" data-sticky-bar>
        <span className="flex-1 text-sm font-bold">Guide strength {strength.percent}%</span>
        <button type="button" className="btn btn-outline min-h-11 px-3" onClick={() => setView("preview")}>
          Preview
        </button>
        <button type="button" className="btn btn-coral min-h-11 px-3" onClick={() => document.querySelector("[data-box='downloads']")?.scrollIntoView({ behavior: "smooth" })}>
          Download
        </button>
      </div>
    </div>
  );
}
