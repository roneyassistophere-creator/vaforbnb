"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createResourceAction, savePackAction, setPackStatusAction, setRequestStatusAction } from "@/app/admin/resourceActions";
import { packProblems, seoLimits, type Problems } from "@/lib/resources/logic";
import { formatOrder, formats, jobOrder, jobs, menuColumns, packPath, whoForOptions, type Pack, type RequestStatus, type Resource, type ResourceRequest } from "@/lib/resources/types";
import { Field, Section, StatusPill } from "./fields";

/* ---- New resource ------------------------------------------------------------------- */

export function NewResourceForm() {
  const router = useRouter();
  const [v, setV] = useState({ title: "", slug: "", job: "time", format: "pdf" });
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const slugFrom = (t: string) => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (
    <form
      className="grid gap-3 rounded-[18px] border border-line bg-white p-5 md:grid-cols-[2fr_2fr_1fr_1fr_auto] md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createResourceAction(v);
          setMsg(r.message);
          if (r.ok && r.id) router.push(`/admin/resources/${r.id}`);
        });
      }}
      data-new-resource
    >
      <Field id="nr-title" label="Title">
        <input id="nr-title" className="field min-h-11" value={v.title} onChange={(e) => setV({ ...v, title: e.target.value, slug: v.slug === slugFrom(v.title) ? slugFrom(e.target.value) : v.slug })} required />
      </Field>
      <Field id="nr-slug" label="Slug">
        <input id="nr-slug" className="field min-h-11" value={v.slug} onChange={(e) => setV({ ...v, slug: e.target.value.toLowerCase() })} required />
      </Field>
      <Field id="nr-job" label="Job">
        <select id="nr-job" className="field min-h-11" value={v.job} onChange={(e) => setV({ ...v, job: e.target.value })}>
          {jobOrder.map((k) => (
            <option key={k} value={k}>
              {jobs[k].t}
            </option>
          ))}
        </select>
      </Field>
      <Field id="nr-format" label="Format">
        <select id="nr-format" className="field min-h-11" value={v.format} onChange={(e) => setV({ ...v, format: e.target.value })}>
          {formatOrder.map((k) => (
            <option key={k} value={k}>
              {formats[k].label}
            </option>
          ))}
        </select>
      </Field>
      <button type="submit" className="btn btn-coral min-h-11" disabled={pending}>
        Create draft
      </button>
      {msg && (
        <p className="m-0 text-sm md:col-span-5" role="status">
          {msg}
        </p>
      )}
    </form>
  );
}

/* ---- Packs --------------------------------------------------------------------------- */

export function PacksEditor({ packs, resources, tools, role }: { packs: Pack[]; resources: Pick<Resource, "slug" | "title" | "status">[]; tools: { value: string; label: string }[]; role: "admin" | "editor" }) {
  const blank: Pack = { id: "", slug: "", title: "", status: "draft", featured: false, menuColumn: null, menuOrder: 0, content: { menuLabel: "", description: "", forLine: "", whoFor: [], resources: [], relatedTools: [], seoTitle: "", seoDescription: "" }, downloads: 0, createdAt: "", createdBy: "", updatedAt: "", updatedBy: "" };
  return (
    <div className="grid gap-4">
      {packs.map((p) => (
        <PackForm key={`${p.id}-${p.updatedAt}-${p.status}`} initial={p} resources={resources} tools={tools} role={role} />
      ))}
      <details className="rounded-[18px] border border-line bg-white p-5">
        <summary className="min-h-11 cursor-pointer font-bold">Add a pack</summary>
        <PackForm initial={blank} resources={resources} tools={tools} role={role} />
      </details>
    </div>
  );
}

function PackForm({ initial, resources, tools, role }: { initial: Pack; resources: Pick<Resource, "slug" | "title" | "status">[]; tools: { value: string; label: string }[]; role: "admin" | "editor" }) {
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [msg, setMsg] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const [pending, start] = useTransition();
  const c = p.content;
  const setC = (patch: Partial<Pack["content"]>) => setP({ ...p, content: { ...c, ...patch } });
  const needs = packProblems(p, true, resources);
  const id = p.id || "new";
  return (
    <Section title={p.title || "New pack"}>
      <div className="flex flex-wrap items-center gap-2" data-pack-form={p.slug || "new"}>
        <StatusPill status={p.status} />
        <button type="button" className="btn btn-coral min-h-11" disabled={pending} onClick={() => start(async () => { const r = await savePackAction(p.id || null, { title: p.title, slug: p.slug, featured: p.featured, menuColumn: p.menuColumn, menuOrder: p.menuOrder, content: p.content }); setMsg(r.message); setProblems(r.problems ?? {}); if (r.ok) router.refresh(); })}>
          Save pack
        </button>
        {role === "admin" && p.id && p.status !== "published" && (
          <button type="button" className="btn btn-ink min-h-11" disabled={pending} onClick={() => start(async () => { const r = await setPackStatusAction(p.id, "published"); setMsg(r.message); if (r.ok) router.refresh(); })}>
            Publish
          </button>
        )}
        {role === "admin" && p.id && p.status === "published" && (
          <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => start(async () => { const r = await setPackStatusAction(p.id, "draft"); setMsg(r.message); if (r.ok) router.refresh(); })}>
            Move to draft
          </button>
        )}
        {role === "admin" && p.id && p.status !== "archived" && (
          <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => start(async () => { const r = await setPackStatusAction(p.id, "archived"); setMsg(r.message); if (r.ok) router.refresh(); })}>
            Archive
          </button>
        )}
        {p.status === "published" && (
          <Link href={packPath(p.slug)} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-brand">
            View live page
          </Link>
        )}
        <span className="text-sm" role="status">
          {msg}
        </span>
      </div>
      {p.id && Object.keys(needs).length > 0 && <p className="m-0 rounded-[12px] bg-coral-50 px-3 py-2 text-sm">Before it can be published: {Object.values(needs).join(" ")}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <Field id={`pk-title-${id}`} label="Title" error={problems.title}>
          <input id={`pk-title-${id}`} className="field min-h-11" value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} />
        </Field>
        <Field id={`pk-slug-${id}`} label="Slug" hint={`/free-resources/packs/${p.slug || "…"}`} error={problems.slug}>
          <input id={`pk-slug-${id}`} className="field min-h-11" value={p.slug} onChange={(e) => setP({ ...p, slug: e.target.value.toLowerCase() })} />
        </Field>
        <Field id={`pk-menu-${id}`} label="Menu name" hint="e.g. New host starter pack">
          <input id={`pk-menu-${id}`} className="field min-h-11" value={c.menuLabel} onChange={(e) => setC({ menuLabel: e.target.value })} />
        </Field>
      </div>
      <Field id={`pk-for-${id}`} label="One-line “for…” description" count={{ n: c.forLine.length, max: 80 }}>
        <input id={`pk-for-${id}`} className="field min-h-11" value={c.forLine} onChange={(e) => setC({ forLine: e.target.value })} />
      </Field>
      <Field id={`pk-desc-${id}`} label="Description" error={problems.description}>
        <textarea id={`pk-desc-${id}`} className="field" rows={3} value={c.description} onChange={(e) => setC({ description: e.target.value })} />
      </Field>
      <fieldset className="m-0 grid gap-2 border-0 p-0">
        <legend className="mb-1 text-[15px] font-bold">Who it’s for</legend>
        <div className="flex flex-wrap gap-2">
          {whoForOptions.map((w) => (
            <label key={w} className="flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-3 text-sm font-semibold">
              <input type="checkbox" className="size-5 accent-ink" checked={c.whoFor.includes(w)} onChange={(e) => setC({ whoFor: e.target.checked ? [...c.whoFor, w] : c.whoFor.filter((x) => x !== w) })} />
              {w}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-2">
        <p className="m-0 text-[15px] font-bold">Resources, in order</p>
        {problems.resources && <p className="m-0 text-sm font-bold text-brand">{problems.resources}</p>}
        <ol className="m-0 grid gap-1 pl-5 text-sm">
          {c.resources.map((s, i) => {
            const r = resources.find((x) => x.slug === s);
            return (
              <li key={s}>
                <span className="font-semibold">{r?.title ?? s}</span> {r && r.status !== "published" && <span className="text-muted">({r.status}: not shown until published)</span>}{" "}
                {i > 0 && (
                  <button type="button" className="min-h-11 cursor-pointer border-0 bg-transparent px-2 font-bold text-brand" onClick={() => { const n = [...c.resources]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setC({ resources: n }); }}>
                    Up
                  </button>
                )}
                <button type="button" className="min-h-11 cursor-pointer border-0 bg-transparent px-2 font-bold text-brand" onClick={() => setC({ resources: c.resources.filter((x) => x !== s) })}>
                  Remove
                </button>
              </li>
            );
          })}
        </ol>
        <select aria-label="Add a resource to the pack" className="field min-h-11 max-w-[420px]" value="" onChange={(e) => e.target.value && setC({ resources: [...c.resources, e.target.value] })}>
          <option value="">Add a resource…</option>
          {resources
            .filter((r) => !c.resources.includes(r.slug))
            .map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.title}
              </option>
            ))}
        </select>
      </div>
      <fieldset className="m-0 grid gap-2 border-0 p-0">
        <legend className="mb-1 text-[15px] font-bold">Related free tools</legend>
        <div className="flex flex-wrap gap-2">
          {tools.map((t) => (
            <label key={t.value} className="flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-3 text-sm">
              <input type="checkbox" className="size-5 accent-ink" checked={c.relatedTools.includes(t.value)} onChange={(e) => setC({ relatedTools: e.target.checked ? [...c.relatedTools, t.value] : c.relatedTools.filter((x) => x !== t.value) })} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 md:grid-cols-3">
        <Field id={`pk-col-${id}`} label="Menu column">
          <select id={`pk-col-${id}`} className="field min-h-11" value={p.menuColumn ?? ""} onChange={(e) => setP({ ...p, menuColumn: (e.target.value || null) as Pack["menuColumn"] })}>
            <option value="">Not in the menu</option>
            {menuColumns.map((m) => (
              <option key={m.key} value={m.key}>
                {m.title}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`pk-order-${id}`} label="Menu order">
          <input id={`pk-order-${id}`} type="number" className="field min-h-11" value={p.menuOrder} onChange={(e) => setP({ ...p, menuOrder: Number(e.target.value) || 0 })} />
        </Field>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm font-bold">
          <input type="checkbox" className="size-5 accent-ink" checked={p.featured} onChange={(e) => setP({ ...p, featured: e.target.checked })} />
          Featured
        </label>
      </div>
      <Field id={`pk-seo-${id}`} label="SEO title" error={problems.seoTitle} count={{ n: c.seoTitle.length, max: seoLimits.title }}>
        <input id={`pk-seo-${id}`} className="field min-h-11" value={c.seoTitle} onChange={(e) => setC({ seoTitle: e.target.value })} />
      </Field>
      <Field id={`pk-seod-${id}`} label="Meta description" error={problems.seoDescription} count={{ n: c.seoDescription.length, max: seoLimits.description }}>
        <textarea id={`pk-seod-${id}`} className="field" rows={2} value={c.seoDescription} onChange={(e) => setC({ seoDescription: e.target.value })} />
      </Field>
      {p.id && (
        <p className="m-0 text-[13px] text-muted">
          {p.downloads} “Download all” downloads (admin only) · updated by {p.updatedBy}
        </p>
      )}
    </Section>
  );
}

/* ---- Requests inbox -------------------------------------------------------------------- */

export function RequestsInbox({ requests, role }: { requests: ResourceRequest[]; role: "admin" | "editor" }) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const open = requests.filter((r) => r.status === "new" || r.status === "planned");
  const closed = requests.filter((r) => r.status === "done" || r.status === "rejected").slice(0, 50);
  const act = (id: string, to: RequestStatus) =>
    start(async () => {
      const r = await setRequestStatusAction(id, to, notes[id] ?? "");
      setMsg(r.message);
      router.refresh();
    });
  return (
    <div className="grid gap-4">
      <p className="m-0 text-sm" role="status">
        {msg}
      </p>
      {!open.length && <p className="m-0 rounded-[14px] bg-white px-4 py-3 text-sm text-muted">No open requests.</p>}
      {open.map((r) => (
        <article key={r.id} className="grid gap-2 rounded-[18px] border border-line bg-white p-5" data-request={r.id}>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-lg font-extrabold">{r.idea}</h2>
            <StatusPill status={r.status} />
          </div>
          <p className="m-0 text-sm text-ink-copy">Sent {new Date(r.createdAt).toLocaleString("en-GB", { timeZone: "Europe/London" })}</p>
          {r.message && <p className="m-0 rounded-[12px] bg-cloud-2 px-3 py-2 text-sm">{r.message}</p>}
          {role === "admin" && r.email && <p className="m-0 text-[13px] text-muted">Email (deleted when closed): {r.email}</p>}
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid gap-1">
              <label htmlFor={`rq-note-${r.id}`} className="text-[12px] font-bold">
                Note (optional)
              </label>
              <input id={`rq-note-${r.id}`} className="field min-h-11" value={notes[r.id] ?? r.note ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
            </div>
            {r.status === "new" && (
              <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => act(r.id, "planned")}>
                Planned
              </button>
            )}
            <button type="button" className="btn btn-ink min-h-11" disabled={pending} onClick={() => act(r.id, "done")} data-request-done>
              Done
            </button>
            <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => act(r.id, "rejected")}>
              Reject
            </button>
          </div>
        </article>
      ))}
      {closed.length > 0 && (
        <details className="rounded-[18px] border border-line bg-white p-5">
          <summary className="min-h-11 cursor-pointer font-bold">Closed requests ({closed.length})</summary>
          <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-sm">
            {closed.map((r) => (
              <li key={r.id}>
                {r.idea} · <strong className="capitalize">{r.status}</strong>
                {r.note ? ` · ${r.note}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
