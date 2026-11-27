"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type ReactNode } from "react";
import { saveMessageLibraryAction } from "@/app/admin/messageActions";
import { cn } from "@/lib/cn";
import { channels, checkMessage, fillTemplate, finish, lengths, placeholdersIn, situationById, tones, validateLibrary, validateTemplate, type Channel, type Content, type Library, type Rules, type Template } from "@/lib/tools/guest-messages";

/** Sample details for the live preview (alongside the library's example property). */
const SAMPLE: Record<string, string> = {
  guestName: "Sam Jones",
  checkInDate: "2027-03-14",
  otherDates: "18 to 21 March",
  nights: "14",
  changeDetails: "moving check-in to 15 March",
  earlyCheckInTime: "13:00",
  lateCheckOutTime: "13:00",
  issue: "the shower pressure",
  fixAction: "The plumber replaced the shower valve",
  visitReason: "a plumber",
  visitDate: "2027-03-15",
  visitTime: "10:00",
  maxGuests: "2",
  item: "a phone charger",
  reviewPoint: "the shower pressure",
  damage: "a cracked shower screen",
};

const LISTS: { k: keyof Rules | `gating.${"phrases" | "incentiveWords"}` | "contact.webMarkers"; label: string; hint: string }[] = [
  { k: "offPlatform", label: "Off-platform invitations (blocking on platforms)", hint: "One per line, e.g. “WhatsApp me”." },
  { k: "contact.webMarkers", label: "Web address markers (blocking on platforms)", hint: "www., http, .com, .co.uk and other domain endings." },
  { k: "gating.phrases", label: "Review gating phrases (warning)", hint: "“5 stars”, “only review if”…" },
  { k: "gating.incentiveWords", label: "Review incentive words (warning when in the same sentence as “review”)", hint: "discount, % off, refund…" },
  { k: "codeWords", label: "Code words (blocking before booking)", hint: "door code, password…" },
  { k: "argumentative", label: "Argumentative words (public replies, warning)", hint: "lie, ridiculous…" },
  { k: "compensation", label: "Refund or compensation words (public replies, warning)", hint: "refund, compensation…" },
  { k: "twentyFourSeven", label: "24/7 promises (warning)", hint: "24/7, any time day or night…" },
];

function getList(r: Rules, k: string): string[] {
  if (k === "gating.phrases") return r.gating.phrases;
  if (k === "gating.incentiveWords") return r.gating.incentiveWords;
  if (k === "contact.webMarkers") return r.contact.webMarkers;
  return r[k as keyof Rules] as string[];
}
function setList(r: Rules, k: string, xs: string[]): Rules {
  if (k === "gating.phrases") return { ...r, gating: { ...r.gating, phrases: xs } };
  if (k === "gating.incentiveWords") return { ...r, gating: { ...r.gating, incentiveWords: xs } };
  if (k === "contact.webMarkers") return { ...r, contact: { ...r.contact, webMarkers: xs } };
  return { ...r, [k]: xs };
}
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      {hint && <p className="m-0 text-[12px] text-muted">{hint}</p>}
      {children}
    </div>
  );
}

export function MessageTemplatesEditor({ initial, seeded }: { initial: Content; seeded: boolean }) {
  const router = useRouter();
  const { discrimination, ...start } = initial;
  const [lib, setLib] = useState<Library>(start);
  const [tab, setTab] = useState<"templates" | "rules" | "json">("templates");
  const [situation, setSituation] = useState(lib.situations[0]?.id ?? "");
  const [index, setIndex] = useState(() => lib.templates.findIndex((t) => t.situation === (lib.situations[0]?.id ?? "")));
  const [json, setJson] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok: boolean; errors?: string[] }>({ text: "", ok: true });
  const [pending, startSave] = useTransition();

  const content: Content = useMemo(() => ({ ...lib, discrimination }), [lib, discrimination]);
  const all = useMemo(() => validateLibrary(lib, discrimination), [lib, discrimination]);
  const t: Template | undefined = lib.templates[index];
  const s = situationById(lib, situation);
  const forSituation = lib.templates.map((x, i) => ({ x, i })).filter(({ x }) => x.situation === situation);

  const setT = (patch: Partial<Template>) => setLib((l) => ({ ...l, templates: l.templates.map((x, i) => (i === index ? { ...x, ...patch } : x)) }));
  const errors = t ? validateTemplate(t, content) : [];
  const preview = useMemo(() => {
    if (!t) return null;
    const f = fillTemplate(t, SAMPLE, lib.example.profile, lib);
    const channel: Channel = s?.publicReply ? "public-reply" : (t.channel ?? "any") === "any" ? "airbnb" : (t.channel as Channel);
    const text = finish(f.text, channel, SAMPLE, lib.example.profile, lib);
    return { text, subject: f.subject, check: checkMessage(text, { channel, situation: s, guestName: SAMPLE.guestName, names: [lib.example.profile.hostName, lib.example.profile.propertyName], secrets: [lib.example.profile.accessCode, lib.example.profile.wifiPassword] }, content), channel };
  }, [t, s, lib, content]);

  const pickSituation = (id: string) => {
    setSituation(id);
    setIndex(lib.templates.findIndex((x) => x.situation === id));
  };

  return (
    <div className="grid gap-4" data-message-admin>
      {!seeded && <p className="m-0 rounded-[12px] bg-amber-50 p-3 text-sm">The library isn’t in the database yet, so you’re seeing the built-in version. Saving stores it.</p>}
      <div role="tablist" aria-label="Message templates" className="flex flex-wrap gap-2">
        {(
          [
            ["templates", "Templates"],
            ["rules", "Word lists and messages"],
            ["json", "Situations, fields and plan"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("min-h-11 rounded-[10px] px-4 text-sm font-bold", tab === id ? "bg-ink text-white" : "bg-fog text-ink")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "templates" && (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr_1fr]">
          <section className="grid content-start gap-3 rounded-[18px] border border-line bg-white p-4">
            <Field id="mt-situation" label="Situation">
              <select id="mt-situation" className="field min-h-11" value={situation} onChange={(e) => pickSituation(e.target.value)}>
                {lib.groups.map((g) => (
                  <optgroup key={g.id} label={g.label}>
                    {lib.situations
                      .filter((x) => x.group === g.id)
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.label}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <ul className="m-0 grid list-none gap-1 p-0" aria-label="Templates for this situation">
              {forSituation.map(({ x, i }) => (
                <li key={i}>
                  <button type="button" onClick={() => setIndex(i)} aria-current={i === index ? "true" : undefined} className={cn("min-h-11 w-full rounded-[10px] px-3 text-left text-sm", i === index ? "bg-ink text-white" : "bg-fog")}>
                    {[x.variant ?? "default", x.channel ?? "any", x.tone ?? "friendly", x.length ?? "standard"].join(" · ")}
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-outline min-h-11 px-3"
                data-add-template
                onClick={() => {
                  const copy: Template = t && t.situation === situation ? { ...t, tone: "professional" } : { situation, body: "Hi {guestName}, … {hostName}", fields: ["guestName", "hostName"] };
                  setLib((l) => ({ ...l, templates: [...l.templates, copy] }));
                  setIndex(lib.templates.length);
                }}
              >
                Add a version
              </button>
              {t && forSituation.length > 1 && (
                <button
                  type="button"
                  className="btn btn-outline min-h-11 px-3"
                  onClick={() => {
                    if (!window.confirm("Delete this template version?")) return;
                    setLib((l) => ({ ...l, templates: l.templates.filter((_, i) => i !== index) }));
                    setIndex(lib.templates.findIndex((x, i) => x.situation === situation && i !== index));
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          </section>

          {t ? (
            <section className="grid content-start gap-3 rounded-[18px] border border-line bg-white p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {s?.variants?.length ? (
                  <Field id="mt-variant" label="Variant">
                    <select id="mt-variant" className="field min-h-11" value={t.variant ?? s.variants[0].id} onChange={(e) => setT({ variant: e.target.value })}>
                      {s.variants.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                ) : null}
                <Field id="mt-channel" label="Channel">
                  <select id="mt-channel" className="field min-h-11" value={t.channel ?? "any"} onChange={(e) => setT({ channel: e.target.value === "any" ? undefined : (e.target.value as Channel) })}>
                    <option value="any">Any channel</option>
                    {channels.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="mt-tone" label="Tone">
                  <select id="mt-tone" className="field min-h-11" value={t.tone ?? "friendly"} onChange={(e) => setT({ tone: e.target.value as Template["tone"] })}>
                    {tones.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="mt-length" label="Length">
                  <select id="mt-length" className="field min-h-11" value={t.length ?? "standard"} onChange={(e) => setT({ length: e.target.value as Template["length"] })}>
                    {lengths.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              {t.channel === "direct-email" && (
                <Field id="mt-subject" label="Email subject" hint="Leave empty to use the situation’s subject.">
                  <input id="mt-subject" className="field min-h-11" value={t.subject ?? ""} onChange={(e) => setT({ subject: e.target.value || undefined })} />
                </Field>
              )}
              <Field id="mt-body" label="Message" hint="{placeholders} are filled in; [[optional parts]] are left out when their placeholder is empty. Use straight apostrophes (').">
                <textarea id="mt-body" rows={8} className="field p-3 font-mono text-[13px]" value={t.body} onChange={(e) => setT({ body: e.target.value })} />
              </Field>
              <Field id="mt-fields" label="Fields" hint="Comma-separated field names, in form order.">
                <input id="mt-fields" className="field min-h-11" value={t.fields.join(", ")} onChange={(e) => setT({ fields: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
              </Field>
              <button type="button" className="btn btn-outline min-h-11 justify-self-start px-3" onClick={() => setT({ fields: placeholdersIn(t.body) })}>
                Use the placeholders in the message
              </button>
              <details>
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Placeholder list</summary>
                <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                  {Object.entries(lib.fields).map(([k, f]) => (
                    <li key={k}>
                      <button type="button" className="min-h-11 rounded-[8px] bg-fog px-2 text-[12px]" title={f.label} onClick={() => setT({ body: `${t.body}{${k}}` })}>
                        {`{${k}}`} <span className="text-muted">{f.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
              <div data-template-errors aria-live="polite">
                {errors.length ? (
                  <ul className="m-0 grid gap-1 rounded-[12px] bg-coral-50 p-3 pl-7 text-sm text-brand">
                    {errors.map((e) => (
                      <li key={e}>✕ {e}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 text-sm font-bold text-green">✓ This template passes the checks.</p>
                )}
              </div>
            </section>
          ) : (
            <p className="text-sm">No template for this situation yet. Add a version.</p>
          )}

          {preview && (
            <section className="grid content-start gap-3 rounded-[18px] border border-line bg-white p-4" aria-label="Live preview">
              <h2 className="m-0 text-base font-extrabold">Live preview</h2>
              <p className="m-0 text-[12px] text-muted">With sample details ({lib.example.profile.propertyName}, guest Sam Jones).</p>
              {preview.subject && t?.channel === "direct-email" && (
                <p className="m-0 text-sm">
                  <b>Subject:</b> {preview.subject}
                </p>
              )}
              <p className="m-0 rounded-[12px] bg-cream p-3 text-sm whitespace-pre-wrap" data-admin-preview>
                {preview.text}
              </p>
              <ul className="m-0 grid list-none gap-1 p-0 text-sm">
                {preview.check.issues.map((i) => (
                  <li key={i.type}>
                    {i.severity === "blocking" ? "✕" : "⚠"} {i.label}
                  </li>
                ))}
                {preview.check.passes.map((p) => (
                  <li key={p} className="text-green">
                    ✓ {p}
                  </li>
                ))}
              </ul>
              {s?.notes && <p className="m-0 text-[12px] text-muted">Host note: {s.notes}</p>}
            </section>
          )}
        </div>
      )}

      {tab === "rules" && (
        <section className="grid gap-4 rounded-[18px] border border-line bg-white p-5 md:grid-cols-2">
          {LISTS.map((l) => (
            <Field key={l.k} id={`mt-${l.k}`} label={l.label} hint={l.hint}>
              <textarea id={`mt-${l.k}`} rows={5} className="field p-3 text-[13px]" defaultValue={getList(lib.rules, l.k).join("\n")} onBlur={(e) => setLib((x) => ({ ...x, rules: setList(x.rules, l.k, lines(e.target.value)) }))} />
            </Field>
          ))}
          <Field id="mt-max" label="Public reply length limit (characters)" hint="VERIFY against the platforms’ current limits.">
            <input id="mt-max" inputMode="numeric" className="field min-h-11" value={String(lib.rules.publicReplyMax)} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, publicReplyMax: Math.max(1, Number(e.target.value) || 0) } }))} />
          </Field>
          <Field id="mt-digits" label="Phone numbers: minimum digits">
            <input id="mt-digits" inputMode="numeric" className="field min-h-11" value={String(lib.rules.contact.phoneMinDigits)} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, contact: { ...x.rules.contact, phoneMinDigits: Math.max(5, Number(e.target.value) || 7) } } }))} />
          </Field>
          {(Object.keys(lib.rules.messages) as (keyof Rules["messages"])[]).map((k) => (
            <Field key={k} id={`mt-msg-${k}`} label={`Checker message: ${k}`}>
              <input id={`mt-msg-${k}`} className="field min-h-11" value={lib.rules.messages[k]} onChange={(e) => setLib((x) => ({ ...x, rules: { ...x.rules, messages: { ...x.rules.messages, [k]: e.target.value } } }))} />
            </Field>
          ))}
          <p className="m-0 text-[12px] text-muted md:col-span-2">Discrimination words are shared with the House rules generator ({discrimination.length} words) and edited there.</p>
        </section>
      )}

      {tab === "json" && (
        <section className="grid gap-3 rounded-[18px] border border-line bg-white p-5">
          <p className="m-0 text-sm">Situations (names, “use when”, icons, variants, notes), groups, the field dictionary, message plan timings and the example property, as JSON. Add a situation here, then add its templates.</p>
          <textarea
            aria-label="Situations, fields and plan (JSON)"
            rows={20}
            className="field p-3 font-mono text-[12px]"
            value={json || JSON.stringify({ groups: lib.groups, situations: lib.situations, fields: lib.fields, plan: lib.plan, example: lib.example }, null, 2)}
            onChange={(e) => setJson(e.target.value)}
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-outline min-h-11 px-4"
              onClick={() => {
                try {
                  const v = JSON.parse(json || "{}") as Partial<Library>;
                  if (!Array.isArray(v.situations) || !Array.isArray(v.groups) || !v.fields || !Array.isArray(v.plan) || !v.example) throw new Error("Keep groups, situations, fields, plan and example.");
                  setLib((x) => ({ ...x, groups: v.groups!, situations: v.situations!, fields: v.fields!, plan: v.plan!, example: v.example! }));
                  setJson("");
                  setJsonError("");
                } catch (e) {
                  setJsonError((e as Error).message);
                }
              }}
            >
              Apply
            </button>
            {jsonError && <p className="m-0 text-sm font-bold text-brand">{jsonError}</p>}
          </div>
        </section>
      )}

      <div className="sticky bottom-0 grid gap-2 rounded-[18px] border border-line bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn btn-coral min-h-12"
            disabled={pending}
            data-save-library
            onClick={() =>
              startSave(async () => {
                const r = await saveMessageLibraryAction(lib);
                setMsg({ text: r.message, ok: r.ok, errors: r.errors });
                if (r.ok && r.version) setLib((x) => ({ ...x, library: { ...x.library, version: r.version! } }));
                router.refresh();
              })
            }
          >
            Save the library
          </button>
          <span className="text-sm text-ink-copy">
            Version {lib.library.version} · last reviewed {lib.library.lastReviewed} · {all.length ? `${all.length} ${all.length === 1 ? "problem" : "problems"} to fix` : "no problems"}
          </span>
          {msg.text && (
            <p className={cn("m-0 text-sm font-bold", msg.ok ? "text-green" : "text-brand")} role="status">
              {msg.text}
            </p>
          )}
        </div>
        {(msg.errors ?? all).length > 0 && (
          <details>
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Show the problems</summary>
            <ul className="m-0 grid gap-1 pl-5 text-sm">
              {(msg.errors ?? all).slice(0, 50).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
