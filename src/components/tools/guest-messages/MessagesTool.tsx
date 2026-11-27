"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Chips } from "@/components/tools/profit/Fields";
import { propertiesKey, savedKey, storageKey, toolSlug } from "@/content/tools/guestMessagesId";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { deviceStorage } from "@/lib/tools/deviceStorage";
import type { Figures } from "@/lib/tools/figures";
import { makeHandoff, readHandoffData, writeHandoff } from "@/lib/tools/handoff";
import { isToolLive } from "@/content/tools/catalog";
import { toolPath as guidePath, toolSlug as guideSlug } from "@/content/tools/welcomeGuideId";
import {
  buildMessage,
  channels,
  checkMessage,
  cleanProperties,
  cleanSaved,
  defaultCurrent,
  defaultVariant,
  fillSaved,
  importProfile,
  isDirect,
  lengths,
  newId,
  readContent,
  removeSpans,
  searchSituations,
  situationById,
  smsParts,
  toTemplateText,
  tones,
  type Channel,
  type Current,
  type Issue,
  type Profile,
  type PropertyRec,
  type SavedMessage,
} from "@/lib/tools/guest-messages";
import { PlanTab } from "./PlanTab";
import { CheckerList, copyText, Highlighted } from "./Preview";
import { FieldInput, PropertyPanel, SensitiveChip } from "./PropertyPanel";
import { SavedTab } from "./SavedTab";

const STEPS = ["Situation", "Details", "Message"] as const;
const IMPORTS = [
  { kind: "welcome-guide", label: "Import from the Welcome guide builder", name: "Welcome guide builder" },
  { kind: "house-rules", label: "Import from the House rules generator", name: "House rules generator" },
];
const profileData = (d: unknown) => (d && typeof d === "object" && (d as { profile?: unknown }).profile && typeof (d as { profile: unknown }).profile === "object" ? (d as { profile: Record<string, unknown> }) : null);
const firstProperty = (): PropertyRec => ({ id: newId(), name: "My property", profile: {} });

export function MessagesTool({ figures }: { figures: Figures }) {
  const content = useMemo(() => readContent(figures), [figures]);
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [properties, setProperties] = useState<PropertyRec[]>(() => [{ id: "main", name: "My property", profile: {} }]);
  const [activeId, setActiveId] = useState("");
  const [cur, setCur] = useState<Current>(() => defaultCurrent(content));
  const [saved, setSaved] = useState<SavedMessage[]>([]);
  const [q, setQ] = useState("");
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<"plan" | "saved">("plan");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "confirm" | "fallback">("idle");
  const [anyway, setAnyway] = useState(false);
  const [saveName, setSaveName] = useState<string | null>(null);
  const [imports, setImports] = useState<{ kind: string; label: string; data: unknown; name: string }[]>([]);
  const [notice, setNotice] = useState<{ text: string; prev: Profile } | null>(null);
  const [flash, setFlash] = useState("");
  const seenIssues = useRef(new Set<string>());

  // Read the device once.
  useEffect(() => {
    const props = cleanProperties(deviceStorage.read(propertiesKey));
    const st = deviceStorage.read<{ activeId?: string; current?: Current }>(storageKey);
    // Reading the device once after mount (storage isn't available on the server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (props.length) setProperties(props);
    const list = props.length ? props : properties;
    setActiveId(st?.activeId && list.some((p) => p.id === st.activeId) ? st.activeId : list[0].id);
    if (st?.current && situationById(content, st.current.situation)) setCur({ ...defaultCurrent(content), ...st.current, values: st.current.values ?? {} });
    setSaved(cleanSaved(deviceStorage.read(savedKey)));
    setImports(
      IMPORTS.flatMap((i) => {
        const h = readHandoffData(i.kind, profileData);
        return h ? [{ ...i, data: h.data }] : [];
      }),
    );
    setReady(true);
    track("tool_opened", toolSlug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const ok = deviceStorage.write(propertiesKey, properties) && deviceStorage.write(storageKey, { activeId, current: cur }) && deviceStorage.write(savedKey, saved);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStorageOk(ok);
    // Share My property with the Welcome guide builder (never the access code).
    const active = properties.find((p) => p.id === activeId) ?? properties[0];
    const { accessCode: _code, ...shareable } = active.profile;
    void _code;
    if (Object.values(shareable).some((v) => v && v.trim())) writeHandoff(makeHandoff("my-property", toolSlug, { profile: shareable }));
  }, [ready, properties, activeId, cur, saved]);

  const active = properties.find((p) => p.id === activeId) ?? properties[0];
  const profile = active.profile;
  const s = situationById(content, cur.situation)!;
  const variant = cur.variant ?? defaultVariant(s);
  const built = buildMessage({ situation: cur.situation, variant, channel: cur.channel, tone: cur.tone, length: cur.length }, cur.values, profile, content);
  const channel: Channel = built?.channel ?? cur.channel;
  const text = cur.edited ?? built?.text ?? "";
  const secrets = [profile.accessCode, profile.wifiPassword, cur.values.accessCode, cur.values.wifiPassword].filter((x): x is string => !!x);
  const check = checkMessage(text, { channel, situation: s, guestName: cur.values.guestName, names: [profile.hostName ?? "", profile.propertyName ?? ""], secrets }, content);
  const direct = isDirect(channel);
  const blocked = check.blocking && !(direct && anyway);
  const empties = check.issues.find((i) => i.type === "empty");
  const warnings = check.issues.length;
  const sms = channel === "direct-sms" ? smsParts(text, content.rules.smsLimits) : null;
  const fields = built?.template.fields ?? [];

  useEffect(() => {
    for (const i of check.issues) {
      const k = `${cur.situation}:${i.type}`;
      if (seenIssues.current.has(k)) continue;
      seenIssues.current.add(k);
      track("checker_issue_shown", toolSlug, { type: i.type, area: channel });
    }
  }, [check.issues, cur.situation, channel]);

  const set = (patch: Partial<Current>) => {
    setCur((c) => ({ ...c, ...patch }));
    setCopyState("idle");
    setAnyway(false);
  };
  const setProfile = (key: string, value: string) => setProperties((ps) => ps.map((p) => (p.id === active.id ? { ...p, profile: { ...p.profile, [key]: value } } : p)));
  const choose = (id: string) => {
    const next = situationById(content, id)!;
    set({ situation: id, variant: defaultVariant(next), edited: null, channel: next.publicReply ? "public-reply" : cur.channel === "public-reply" ? "airbnb" : cur.channel });
    setEditing(false);
    setStep(1);
    track("situation_selected", toolSlug, { type: id });
  };

  const doCopy = async (force = false) => {
    if (blocked) return;
    if (empties && !force) {
      setCopyState("confirm");
      return;
    }
    if (await copyText(text)) {
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2500);
    } else setCopyState("fallback");
    track("message_copied", toolSlug, { type: cur.situation, area: channel, band: cur.tone });
  };

  const fix = (i: Issue) => {
    set({ edited: removeSpans(text, i.spans) });
  };

  const loadExample = () => {
    const ex = content.example;
    const exampleProp: PropertyRec = { id: "example", name: `${ex.profile.propertyName} (example)`, profile: { ...ex.profile } };
    setProperties((ps) => [...ps.filter((p) => p.id !== "example"), exampleProp]);
    setActiveId("example");
    const sit = situationById(content, ex.situation)!;
    setCur({ ...defaultCurrent(content), situation: sit.id, variant: defaultVariant(sit), values: { guestName: ex.guestName } });
    setEditing(false);
    setStep(2);
  };

  const runImport = (i: (typeof imports)[number]) => {
    const r = importProfile(profile, [{ kind: i.kind, data: i.data }], content);
    if (!r.fields.length) {
      setNotice({ text: `Nothing new to import from the ${i.name}: your filled details were kept.`, prev: profile });
      return;
    }
    const labels = r.fields.map((k) => Object.values(content.fields).find((f) => f.profile === k)?.label.toLowerCase() ?? k);
    setNotice({ text: `Imported from the ${i.name}: ${labels.join(", ")}.`, prev: profile });
    setProperties((ps) => ps.map((p) => (p.id === active.id ? { ...p, profile: r.profile } : p)));
    track("import_used", toolSlug, { type: i.kind, count: r.fields.length });
  };

  const saveVersion = (name: string) => {
    const tpl = toTemplateText(text, cur.values, profile, content, !!s.publicReply);
    const m: SavedMessage = { id: newId(), name: name.trim() || s.label, situation: s.id, variant, channel, tone: cur.tone, text: tpl, createdAt: new Date().toISOString() };
    setSaved((xs) => [m, ...xs]);
    setSaveName(null);
    setFlash("Saved to My saved messages.");
    setTimeout(() => setFlash(""), 3000);
    track("saved_message_created", toolSlug, { type: s.id, area: channel });
  };

  const applySaved = (m: SavedMessage) => {
    const sit = situationById(content, m.situation);
    setCur((c) => ({ ...c, situation: sit ? m.situation : c.situation, variant: m.variant, channel: m.channel, tone: m.tone, edited: fillSaved(m, c.values, profile, content) }));
    setEditing(false);
    setStep(2);
    document.getElementById("gm-generator")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const clearData = () => {
    if (!window.confirm("Clear your property details, this message and your saved messages from this device?")) return;
    [propertiesKey, storageKey, savedKey].forEach((k) => deviceStorage.remove(k));
    const p = firstProperty();
    setProperties([p]);
    setActiveId(p.id);
    setCur(defaultCurrent(content));
    setSaved([]);
    setStep(0);
  };

  const results = searchSituations(content, q);
  const channelOptions = channels.filter((c) => c.id !== "public-reply").map((c) => ({ value: c.id, label: c.label }));

  const copyButton = (sticky = false) => (
    <button type="button" className={cn("btn btn-coral min-h-12 disabled:cursor-not-allowed disabled:opacity-50", sticky && "w-full")} disabled={blocked} onClick={() => doCopy()} data-copy={sticky ? "sticky" : "main"} aria-describedby={blocked ? "gm-blocked" : undefined}>
      {copyState === "copied" ? "Copied" : "Copy message"}
    </button>
  );

  return (
    <div className="grid gap-6" data-tool={toolSlug} data-ready={ready ? "" : undefined}>
      <PropertyPanel
        content={content}
        properties={properties}
        activeId={active.id}
        onSelect={setActiveId}
        onAdd={(name) => {
          const p = { id: newId(), name: name.trim() || "New property", profile: {} };
          setProperties((ps) => [...ps, p]);
          setActiveId(p.id);
        }}
        onRename={(name) => setProperties((ps) => ps.map((p) => (p.id === active.id ? { ...p, name: name.trim() || p.name } : p)))}
        onDelete={() => {
          const rest = properties.filter((p) => p.id !== active.id);
          const next = rest.length ? rest : [firstProperty()];
          setProperties(next);
          setActiveId(next[0].id);
        }}
        onChange={setProfile}
        imports={imports.map((i) => ({ kind: i.kind, label: i.label, onImport: () => runImport(i) }))}
        notice={notice?.text ?? ""}
        onUndo={() => {
          if (notice) setProperties((ps) => ps.map((p) => (p.id === active.id ? { ...p, profile: notice.prev } : p)));
          setNotice(null);
        }}
        storageOk={storageOk}
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" className="btn btn-outline min-h-11 px-4" onClick={loadExample} data-example>
          Try an example
        </button>
        <button
          type="button"
          className="min-h-11 text-sm font-bold underline"
          onClick={() => {
            set({ values: {}, edited: null });
            setEditing(false);
          }}
          data-reset
        >
          Reset this message
        </button>
        <button type="button" className="min-h-11 text-sm font-bold underline" onClick={clearData} data-clear>
          Clear my data
        </button>
      </div>
      {active.id === "example" && (
        <p className="m-0 rounded-[12px] bg-violet-50 px-4 py-3 text-sm font-semibold" data-example-banner>
          {content.example.note}
        </p>
      )}

      {/* Mobile: three steps with a progress bar. */}
      <nav aria-label="Steps" className="grid gap-2 md:hidden" data-step-nav>
        <ol className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          {STEPS.map((label, i) => (
            <li key={label}>
              <button type="button" onClick={() => setStep(i)} aria-current={step === i ? "step" : undefined} className={cn("min-h-11 w-full rounded-[10px] text-sm font-bold", step === i ? "bg-ink text-white" : i < step ? "bg-violet-50 text-violet" : "bg-fog text-muted")}>
                {i + 1}. {label}
              </button>
            </li>
          ))}
        </ol>
        <div className="h-1.5 rounded-full bg-fog" aria-hidden="true">
          <div className="h-1.5 rounded-full bg-violet transition-all" style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </nav>

      <div id="gm-generator" className="grid scroll-mt-4 items-start gap-4 md:grid-cols-2 lg:grid-cols-[minmax(250px,300px)_minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* 1. Situation picker (desktop list, mobile step 1). */}
        <section aria-label="Situation" className={cn("grid min-w-0 content-start gap-3 rounded-[20px] border border-line bg-white p-4 md:max-lg:hidden lg:max-h-[820px] lg:overflow-y-auto", step !== 0 && "max-md:hidden")} data-picker>
          <label className="grid gap-1.5 text-sm font-bold">
            Search situations
            <input type="search" className="field min-h-12" placeholder="Search: late check-out, noise, refund…" value={q} onChange={(e) => setQ(e.target.value)} data-situation-search />
          </label>
          {content.groups.map((g) => {
            const items = results.filter((x) => x.group === g.id);
            if (!items.length) return null;
            return (
              <div key={g.id} className="grid gap-1">
                <h3 className="m-0 mt-1 text-[12px] font-extrabold tracking-[0.6px] text-muted uppercase">{g.label}</h3>
                <ul className="m-0 grid list-none gap-1 p-0">
                  {items.map((x) => (
                    <li key={x.id}>
                      <button type="button" onClick={() => choose(x.id)} aria-pressed={x.id === s.id} data-situation={x.id} className={cn("flex min-h-11 w-full items-start gap-2 rounded-[10px] px-2.5 py-2 text-left", x.id === s.id ? "bg-violet-50 ring-2 ring-violet" : "hover:bg-fog")}>
                        <span aria-hidden="true">{x.icon}</span>
                        <span className="grid">
                          <span className="text-sm font-bold">{x.label}</span>
                          <span className="text-[12px] text-muted">{x.useWhen}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {!results.length && <p className="m-0 text-sm text-muted">No situation matches “{q}”. Try “check-in” or “review”.</p>}
        </section>

        {/* 2. Options and details. */}
        <section aria-label="Details" className={cn("grid min-w-0 content-start gap-4 rounded-[20px] border border-line bg-white p-4 md:p-5", step !== 1 && "max-md:hidden")} data-fields>
          <label className="hidden gap-1.5 text-sm font-bold md:max-lg:grid">
            Situation
            <select className="field min-h-12" value={s.id} onChange={(e) => choose(e.target.value)} data-situation-select>
              {content.groups.map((g) => (
                <optgroup key={g.id} label={g.label}>
                  {content.situations
                    .filter((x) => x.group === g.id)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div>
            <h2 className="m-0 text-[18px] font-extrabold" data-current-situation>
              <span aria-hidden="true">{s.icon}</span> {s.label}
            </h2>
            <p className="m-0 mt-1 text-sm text-ink-copy">{s.useWhen}</p>
          </div>
          {s.variants?.length ? <Chips name="gm-variant" legend="Your answer" value={variant ?? ""} options={s.variants.map((v) => ({ value: v.id, label: v.label }))} onChange={(v) => set({ variant: v, edited: null })} /> : null}
          {s.publicReply ? (
            <p className="m-0 rounded-[12px] bg-fog px-3 py-2 text-sm" data-public-reply>
              <b>Public review reply.</b> Everyone can read it, so extra checks apply: keep it calm, brief and free of personal details.
            </p>
          ) : (
            <Chips<Channel>
              name="gm-channel"
              legend="Channel"
              value={channel}
              options={channelOptions}
              onChange={(v) => set({ channel: v, length: v === "direct-sms" ? "brief" : cur.channel === "direct-sms" ? "standard" : cur.length, edited: null })}
            />
          )}
          <Chips name="gm-tone" legend="Tone" value={cur.tone} options={tones.map((t) => ({ value: t.id, label: t.label }))} onChange={(v) => set({ tone: v, edited: null })} />
          <Chips name="gm-length" legend="Length" value={cur.length} options={lengths.map((l) => ({ value: l.id, label: l.label }))} onChange={(v) => set({ length: v, edited: null })} />
          {built && built.fellBack.includes("tone") && <p className="m-0 text-[13px] text-muted">There&apos;s no {cur.tone} version of this one yet, so we&apos;ve used the friendly version.</p>}
          <fieldset className="m-0 grid gap-3 border-none p-0">
            <legend className="mb-2 p-0 text-[15px] font-bold">Details</legend>
            {fields.map((key) => {
              const def = content.fields[key];
              if (!def) return null;
              const fromProfile = def.profile ? (profile[def.profile] ?? "") : "";
              const own = cur.values[key];
              const value = own !== undefined ? own : fromProfile;
              const usingProfile = own === undefined && !!fromProfile;
              return (
                <div key={key} className="grid gap-1.5" data-field={key}>
                  <label htmlFor={`gm-${key}`} className="flex flex-wrap items-center gap-2 text-sm font-bold">
                    {def.label}
                    {usingProfile && <span className="rounded-full bg-violet-50 px-2 py-[2px] text-[11px] font-bold text-violet">from My property</span>}
                  </label>
                  {def.hint && <p className="m-0 text-[12px] text-muted">{def.hint}</p>}
                  <FieldInput id={`gm-${key}`} def={def} value={value} onChange={(v) => set({ values: { ...cur.values, [key]: v } })} />
                  {def.type === "secret" && <SensitiveChip />}
                  {own !== undefined && fromProfile && own !== fromProfile && (
                    <button
                      type="button"
                      className="min-h-11 justify-self-start text-[13px] font-bold underline"
                      onClick={() => {
                        const v = { ...cur.values };
                        delete v[key];
                        set({ values: v });
                      }}
                    >
                      Use My property ({def.type === "secret" ? "hidden" : fromProfile})
                    </button>
                  )}
                </div>
              );
            })}
          </fieldset>
          {s.notes && (
            <p className="m-0 rounded-[12px] bg-amber-25 px-3 py-2 text-sm" data-notes>
              {s.notes}{" "}
              {s.link && (
                <Link href={s.link.href} className="font-bold">
                  {s.link.label}
                </Link>
              )}
            </p>
          )}
          {(s.id === "check-in-day" || s.id === "pre-arrival") && isToolLive(guideSlug) && (
            <p className="m-0 text-sm">
              <Link href={guidePath} className="font-bold" data-guide-link>
                Point guests to your welcome guide
              </Link>{" "}
              (build one free, with a phone version to send before arrival).
            </p>
          )}
          {s.id === "guest-details" && (
            <p className="m-0 text-sm">
              Keep the replies in a <Link href="/free-tools/guest-register-template">guest register</Link>.
            </p>
          )}
          <button type="button" className="btn btn-coral min-h-12 md:hidden" onClick={() => setStep(2)} data-next>
            See my message
          </button>
        </section>

        {/* 3. Preview, checker and copy. */}
        <section aria-label="Message" className={cn("grid min-w-0 content-start gap-3 rounded-[20px] border border-line bg-white p-4 md:p-5 lg:sticky lg:top-4", step !== 2 && "max-md:hidden")} data-message>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 text-[18px] font-extrabold">Your message</h2>
            <button type="button" className="min-h-11 rounded-[10px] border border-line px-3 text-sm font-bold" onClick={() => setEditing(!editing)} data-edit aria-pressed={editing}>
              {editing ? "Done editing" : "Edit"}
            </button>
          </div>
          {channel === "direct-email" && built?.subject && (
            <p className="m-0 text-sm" data-subject>
              <b>Subject:</b> {built.subject}
            </p>
          )}
          <div aria-live="polite">
            {editing ? (
              <label className="grid gap-1.5 text-sm font-bold">
                Edit the message
                <textarea rows={10} className="field p-3 text-[15px] leading-[1.6] font-normal" value={text} onChange={(e) => set({ edited: e.target.value })} data-preview-edit />
              </label>
            ) : (
              <p className="m-0 min-h-[120px] rounded-[14px] bg-cream p-4 text-[15px] leading-[1.6] whitespace-pre-wrap" data-preview>
                <Highlighted text={text} issues={check.issues} />
              </p>
            )}
          </div>
          {cur.edited !== null && <p className="m-0 text-[13px] text-muted">You&apos;ve edited this message, so changes to the details won&apos;t apply until you choose “Reset this message”.</p>}
          {sms && (
            <p className="m-0 text-sm font-bold" data-sms>
              {sms.length} characters · {sms.parts} SMS {sms.parts === 1 ? "part" : "parts"} ({sms.encoding}, {sms.perPart} per part)
            </p>
          )}
          <CheckerList check={check} onFix={fix} />
          {check.blocking && (
            <p id="gm-blocked" className="m-0 text-sm font-bold text-brand">
              Fix the ✕ items before copying.
            </p>
          )}
          {check.blocking && direct && (
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" className="size-5" checked={anyway} onChange={(e) => setAnyway(e.target.checked)} data-copy-anyway />I understand, copy anyway
            </label>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="max-md:hidden">{copyButton()}</span>
            {channel === "direct-email" && built?.subject && (
              <button type="button" className="btn btn-outline min-h-12 max-md:hidden" onClick={() => copyText(built.subject)}>
                Copy subject
              </button>
            )}
            <button type="button" className="btn btn-outline min-h-12" onClick={() => setSaveName(s.label + (variant && s.variants ? ` (${s.variants.find((v) => v.id === variant)?.label})` : ""))} data-save-version>
              Save as my version
            </button>
          </div>
          <span className="sr-only-label" aria-live="polite">
            {copyState === "copied" ? "Message copied" : flash}
          </span>
          {copyState === "confirm" && empties && (
            <div className="grid gap-2 rounded-[12px] bg-amber-25 p-3 text-sm" role="alertdialog" aria-label="Empty details" data-confirm-empty>
              <p className="m-0 font-bold">{empties.message} Copy anyway?</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-coral min-h-11 px-4" onClick={() => doCopy(true)}>
                  Copy anyway
                </button>
                <button
                  type="button"
                  className="btn btn-outline min-h-11 px-4"
                  onClick={() => {
                    setCopyState("idle");
                    setStep(1);
                    document.getElementById(`gm-${built?.empty[0] ?? ""}`)?.focus();
                  }}
                >
                  Fill them in
                </button>
              </div>
            </div>
          )}
          {copyState === "fallback" && (
            <label className="grid gap-1.5 text-sm font-bold">
              Copy didn&apos;t work in this browser. Select the text below and copy it.
              <textarea readOnly rows={8} className="field p-3 font-normal" value={text} onFocus={(e) => e.currentTarget.select()} />
            </label>
          )}
          {saveName !== null && (
            <form
              className="grid gap-2 rounded-[12px] bg-fog p-3"
              onSubmit={(e) => {
                e.preventDefault();
                saveVersion(saveName);
              }}
            >
              <label className="grid gap-1.5 text-sm font-bold">
                Name this version
                <input className="field min-h-12" value={saveName} onChange={(e) => setSaveName(e.target.value)} data-save-name />
              </label>
              <div className="flex gap-2">
                <button type="submit" className="btn btn-coral min-h-11 px-4" data-save-confirm>
                  Save
                </button>
                <button type="button" className="btn btn-outline min-h-11 px-4" onClick={() => setSaveName(null)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          {flash && (
            <p className="m-0 text-sm font-bold text-green" data-flash>
              {flash}
            </p>
          )}
          <div className="grid gap-1 rounded-[14px] border border-line p-3 text-sm" data-what>
            <b>What this means</b>
            <span>Your message is ready. Read it once, adjust it to the guest, and send it privately.</span>
            {warnings > 0 && (
              <span data-what-flags>
                We&apos;ve flagged {warnings} {warnings === 1 ? "thing" : "things"} to check before sending.
              </span>
            )}
          </div>
          <button type="button" className="min-h-11 justify-self-start text-sm font-bold underline md:hidden" onClick={() => setStep(1)}>
            ← Back to details
          </button>
        </section>
      </div>

      {/* Mobile: sticky copy on the message step. */}
      {step === 2 && (
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:hidden" data-sticky-copy>
          {copyButton(true)}
        </div>
      )}

      <section className="grid gap-4 rounded-[20px] border border-line bg-white p-4 md:p-6" aria-label="Plan and saved messages">
        <div role="tablist" aria-label="More" className="flex flex-wrap gap-2">
          {(
            [
              ["plan", "Message plan"],
              ["saved", `My saved messages${saved.length ? ` (${saved.length})` : ""}`],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("min-h-11 rounded-[10px] px-4 text-sm font-bold", tab === id ? "bg-ink text-white" : "bg-fog text-ink")} data-tab={id}>
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel">
          {tab === "plan" ? (
            <PlanTab content={content} profile={profile} tone={cur.tone} />
          ) : (
            <SavedTab
              content={content}
              saved={saved}
              onUse={applySaved}
              onUpdate={(m) => setSaved((xs) => xs.map((x) => (x.id === m.id ? m : x)))}
              onDelete={(id) => setSaved((xs) => xs.filter((x) => x.id !== id))}
              onDuplicate={(m) => setSaved((xs) => [{ ...m, id: newId(), name: `${m.name} (copy)`, createdAt: new Date().toISOString() }, ...xs])}
            />
          )}
        </div>
      </section>

      <Link
        href="/services/guest-communication"
        className="grid gap-1 rounded-[20px] bg-ink p-6 text-white no-underline hover:text-white"
        data-next-step
        onClick={() => track("next_step_clicked", toolSlug, { type: "guest-communication" })}
      >
        <span className="text-[13px] font-bold tracking-[0.6px] text-coral uppercase">Next step</span>
        <span className="text-[20px] font-extrabold">Want us to handle every guest message? Guest communication →</span>
        <span className="text-sm opacity-85">Our team replies to your guests Mon–Sat, 8am–8pm UK, using the same standards as these templates.</span>
      </Link>
    </div>
  );
}
