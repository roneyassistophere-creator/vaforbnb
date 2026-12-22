"use client";

import { INTERVAL_NOTICE, INTERVALS_LABEL } from "@/lib/tools/certificates/intervals";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removePreviewAction, savePreviewAction, saveResourceAction, setResourceStatusAction } from "@/app/admin/resourceActions";
import { cn } from "@/lib/cn";
import { currentFiles, fileSize, nextVersion, publishProblems, seoLimits, type Problems } from "@/lib/resources/logic";
import { formatOrder, formats, jobOrder, jobs, menuColumns, resourcePath, whoForOptions, type FileVersion, type Resource } from "@/lib/resources/types";
import { Field, linesToList, RowsEditor, Section, StatusPill } from "./fields";

type Opt = { value: string; label: string };

export function ResourceEditor({ initial, others, tools, services, role, ruleChanges = [], linkedChanges = [] }: { initial: Resource; others: Pick<Resource, "id" | "slug" | "title" | "status">[]; tools: Opt[]; services: Opt[]; role: "admin" | "editor"; ruleChanges?: string[]; linkedChanges?: string[] }) {
  const router = useRouter();
  const [r, setR] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const [pending, start] = useTransition();
  const isAdmin = role === "admin";
  const c = r.content;
  const set = (patch: Partial<Resource>) => (setR({ ...r, ...patch }), setDirty(true));
  const setC = (patch: Partial<Resource["content"]>) => set({ content: { ...c, ...patch } });
  const toPublish = publishProblems(r, others, r.id);
  const err = (k: string) => problems[k];

  const save = () =>
    start(async () => {
      const res = await saveResourceAction(r.id, { title: r.title, slug: r.slug, job: r.job, format: r.format, featured: r.featured, menuColumn: r.menuColumn, menuOrder: r.menuOrder, content: r.content, lastUpdated: r.lastUpdated, newUntil: r.newUntil });
      setMsg(res.message);
      setProblems(res.problems ?? {});
      // The form already holds what was saved: no reload, so nothing else on the page (a chosen file) is reset.
      if (res.ok) setDirty(false);
    });
  const status = (to: "draft" | "published" | "archived") =>
    start(async () => {
      if (dirty) {
        setMsg("Save your changes first.");
        return;
      }
      const res = await setResourceStatusAction(r.id, to);
      setMsg(res.message);
      setProblems(res.problems ?? {});
      if (res.ok) router.refresh();
    });

  return (
    <div className="grid gap-4" data-resource-editor={r.slug}>
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-[14px] border border-line bg-white/95 p-3 backdrop-blur">
        <StatusPill status={r.status} />
        <button type="button" className="btn btn-coral min-h-11" onClick={save} disabled={pending} data-save>
          {pending ? "Saving…" : "Save"}
        </button>
        {isAdmin && r.status !== "published" && (
          <button type="button" className="btn btn-ink min-h-11" onClick={() => status("published")} disabled={pending} data-publish>
            Publish
          </button>
        )}
        {isAdmin && r.status === "published" && (
          <button type="button" className="btn btn-outline min-h-11" onClick={() => status("draft")} disabled={pending} data-unpublish>
            Move to draft
          </button>
        )}
        {isAdmin && r.status !== "archived" && (
          <button type="button" className="btn btn-outline min-h-11" onClick={() => status("archived")} disabled={pending} data-archive>
            Archive
          </button>
        )}
        {r.status === "published" && (
          <Link href={resourcePath(r.slug)} className="text-sm font-bold text-brand" target="_blank" rel="noopener noreferrer">
            View live page
          </Link>
        )}
        <Link href={`/free-resources/preview/${r.id}`} className="text-sm font-bold text-brand" target="_blank" rel="noopener noreferrer" data-preview-link>
          Preview page
        </Link>
        {dirty && <span className="text-[13px] font-bold text-brand">Unsaved changes</span>}
        <p className="m-0 w-full text-sm" role="status" data-msg>
          {msg}
        </p>
        {!isAdmin && <p className="m-0 w-full text-[13px] text-muted">Editors save drafts. An admin publishes.</p>}
      </div>

      {ruleChanges.length > 0 && (
        <div className="rounded-[14px] border-2 border-coral bg-coral-50 px-4 py-3 text-sm" role="alert" data-rule-change>
          <strong>A linked rule has changed. Review this resource and upload a new version.</strong> Changed: {ruleChanges.map((a) => `#${a}`).join(", ")}.
        </div>
      )}

      {linkedChanges.includes(INTERVALS_LABEL) && (
        <div className="rounded-[14px] border-2 border-coral bg-coral-50 px-4 py-3 text-sm" role="alert" data-interval-change>
          <strong>{INTERVAL_NOTICE}</strong>
        </div>
      )}
      {linkedChanges.some((l) => l !== INTERVALS_LABEL) && (
        <div className="rounded-[14px] border-2 border-coral bg-coral-50 px-4 py-3 text-sm" role="alert" data-linked-change>
          <strong>Linked content has changed. Review this resource and upload a new version.</strong> Changed: {linkedChanges.filter((l) => l !== INTERVALS_LABEL).join(", ")}.
        </div>
      )}

      {Object.keys(toPublish).length > 0 && (
        <div className="rounded-[14px] bg-coral-50 px-4 py-3 text-sm" data-publish-needs>
          <strong>Before it can be published:</strong> {Object.values(toPublish).join(" ")}
        </div>
      )}

      <Section title="Basics">
        <div className="grid gap-4 md:grid-cols-2">
          <Field id="r-title" label="Title *" error={err("title")}>
            <input id="r-title" className="field min-h-11" value={r.title} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <Field id="r-slug" label="Slug *" hint={`Page: /free-resources/${r.slug || "…"}`} error={err("slug")}>
            <input id="r-slug" className="field min-h-11" value={r.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase() })} />
          </Field>
          <Field id="r-job" label="Job *">
            <select id="r-job" className="field min-h-11" value={r.job} onChange={(e) => set({ job: e.target.value as Resource["job"] })}>
              {jobOrder.map((k) => (
                <option key={k} value={k}>
                  {jobs[k].t}
                </option>
              ))}
            </select>
          </Field>
          <Field id="r-format" label="Format *">
            <select id="r-format" className="field min-h-11" value={r.format} onChange={(e) => set({ format: e.target.value as Resource["format"] })}>
              {formatOrder.map((k) => (
                <option key={k} value={k}>
                  {formats[k].label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field id="r-h1" label="H1" hint="A question or the name. The title is used if empty.">
          <input id="r-h1" className="field min-h-11" value={c.h1} onChange={(e) => setC({ h1: e.target.value })} />
        </Field>
        <Field id="r-short" label="Short answer *" hint="2–3 sentences under the H1." error={err("shortAnswer")} count={{ n: c.shortAnswer.length, max: 320 }}>
          <textarea id="r-short" className="field" rows={3} value={c.shortAnswer} onChange={(e) => setC({ shortAnswer: e.target.value })} />
        </Field>
        <Field id="r-for" label="One-line “for…” description *" hint="Shown in the menu and on cards, e.g. “Room-by-room turnover tasks with photo points”." error={err("forLine")} count={{ n: c.forLine.length, max: 80 }}>
          <input id="r-for" className="field min-h-11" value={c.forLine} onChange={(e) => setC({ forLine: e.target.value })} />
        </Field>
        <Field id="r-keywords" label="Keywords" hint="Comma-separated. Used by the hub search.">
          <input id="r-keywords" className="field min-h-11" value={c.keywords.join(", ")} onChange={(e) => setC({ keywords: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
        </Field>
      </Section>

      <FilesSection r={r} dirty={dirty} problem={err("files")} onDone={(m) => (setMsg(m), router.refresh())} />
      <PreviewsSection r={r} onDone={(m) => (setMsg(m), router.refresh())} />

      <Section title="Page sections">
        <Field id="r-inside" label="What’s inside" hint="One item per line.">
          <textarea id="r-inside" className="field" rows={5} value={c.inside.join("\n")} onChange={(e) => setC({ inside: e.target.value.split("\n") })} onBlur={(e) => setC({ inside: linesToList(e.target.value) })} />
        </Field>
        <Field id="r-howto" label="How to use it" hint="One step per line (numbered on the page).">
          <textarea id="r-howto" className="field" rows={5} value={c.howTo.join("\n")} onChange={(e) => setC({ howTo: e.target.value.split("\n") })} onBlur={(e) => setC({ howTo: linesToList(e.target.value) })} />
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
        <Field id="r-disclaimer" label="Disclaimer line">
          <textarea id="r-disclaimer" className="field" rows={2} value={c.disclaimer} onChange={(e) => setC({ disclaimer: e.target.value })} />
        </Field>
      </Section>

      <Section title="Related">
        <div className="grid gap-4 md:grid-cols-2">
          <Field id="r-tool" label="Related free tool (“Make it yours”)">
            <select id="r-tool" className="field min-h-11" value={c.relatedTool ?? ""} onChange={(e) => setC({ relatedTool: e.target.value || null })}>
              <option value="">None</option>
              {tools.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="r-service" label="Related service">
            <select id="r-service" className="field min-h-11" value={c.relatedService ?? ""} onChange={(e) => setC({ relatedService: e.target.value || null })}>
              <option value="">None</option>
              {services.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <p className="m-0 text-[13px] text-muted">Up to 4. The page shows the first 3 that are published.</p>
        <div className="grid gap-2 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Field key={i} id={`r-rel-${i}`} label={`Related resource ${i + 1}`}>
              <select
                id={`r-rel-${i}`}
                className="field min-h-11"
                value={c.relatedResources[i] ?? ""}
                onChange={(e) => {
                  const next = [...c.relatedResources];
                  next[i] = e.target.value;
                  setC({ relatedResources: next.filter(Boolean) });
                }}
              >
                <option value="">None</option>
                {others
                  .filter((o) => o.id !== r.id)
                  .map((o) => (
                    <option key={o.id} value={o.slug}>
                      {o.title}
                      {o.status !== "published" ? ` (${o.status})` : ""}
                    </option>
                  ))}
              </select>
            </Field>
          ))}
        </div>
      </Section>

      <Section title="More tools, service line and nation notes">
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((k) => (
            <Field key={k} id={`r-also-${k}`} label={`Another free tool ${k + 1} (“Make it yours”)`}>
              <select
                id={`r-also-${k}`}
                className="field min-h-11"
                value={c.alsoTools[k] ?? ""}
                onChange={(e) => {
                  const next = [...c.alsoTools];
                  next[k] = e.target.value;
                  setC({ alsoTools: next.filter(Boolean) });
                }}
              >
                <option value="">None</option>
                {tools.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
          ))}
        </div>
        <Field id="r-service-line" label="Line under the related service" hint="Leave empty to use the service’s own line.">
          <input id="r-service-line" className="field min-h-11" value={c.serviceLine} onChange={(e) => setC({ serviceLine: e.target.value })} />
        </Field>
        <p className="m-0 text-[15px] font-bold">“Differences by nation” table (Stay legal resources)</p>
        <RowsEditor id="nations" rows={c.nationNotes} keys={["nation", "note", "anchor"]} labels={{ nation: "Nation", note: "What’s different", anchor: "Rules Hub anchor (optional)" }} wide="note" onChange={(nationNotes) => setC({ nationNotes })} addLabel="Add a nation" />
      </Section>

      <TemplatesField value={c.templates} onChange={(templates) => setC({ templates })} />

      <Section title="Page notes">
        <p className="m-0 text-[13px] text-muted">Short notes shown after “What’s inside”. The link text must appear in the note, and the link must be a page on this site (starting /).</p>
        <RowsEditor id="notes" rows={c.notes} keys={["text", "linkText", "href"]} labels={{ text: "Note", linkText: "Link text (part of the note)", href: "Link (e.g. /free-resources/uk-safety-checklist)" }} wide="text" onChange={(notes) => setC({ notes })} addLabel="Add a note" />
      </Section>

      <Section title="VERIFY (facts still to confirm)">
        <p className="m-0 text-[13px] text-muted">Never shown on the site. While anything is listed here, the resource can’t be published. Remove each line once you’ve confirmed it (and updated the wording if needed).</p>
        {err("verify") && <p className="m-0 text-sm font-bold text-brand">{err("verify")}</p>}
        <textarea id="r-verify" aria-label="VERIFY items, one per line" className="field" rows={Math.max(3, c.verify.length + 1)} value={c.verify.join("\n")} onChange={(e) => setC({ verify: e.target.value.split("\n") })} onBlur={(e) => setC({ verify: linesToList(e.target.value) })} data-verify />
      </Section>

      <Section title="Rules and sources">
        <p className="m-0 text-[13px] text-muted">Only where the resource mentions rules. Official links must start https://.</p>
        {err("sources") && <p className="m-0 text-sm font-bold text-brand">{err("sources")}</p>}
        <RowsEditor id="sources" rows={c.sources} keys={["title", "url"]} labels={{ title: "Source title", url: "Source URL" }} onChange={(sources) => setC({ sources })} addLabel="Add a source" />
        <p className="m-0 text-[15px] font-bold">UK Rules Hub anchors</p>
        <RowsEditor id="anchors" rows={c.rulesAnchors} keys={["label", "anchor"]} labels={{ label: "Link text", anchor: "Anchor (e.g. rules or fire-safety)" }} onChange={(rulesAnchors) => setC({ rulesAnchors })} addLabel="Add a Rules Hub link" />
      </Section>

      <Section title="FAQ (3–6)">
        <RowsEditor id="faq" rows={c.faq} keys={["q", "a"]} labels={{ q: "Question", a: "Answer" }} wide="a" onChange={(faq) => setC({ faq })} addLabel="Add a question" />
      </Section>

      <Section title="Menu, featured and badges">
        <div className="grid gap-4 md:grid-cols-3">
          <Field id="r-col" label="Menu column">
            <select id="r-col" className="field min-h-11" value={r.menuColumn ?? ""} onChange={(e) => set({ menuColumn: (e.target.value || null) as Resource["menuColumn"] })}>
              <option value="">Not in the menu</option>
              {menuColumns.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.title}
                </option>
              ))}
            </select>
          </Field>
          <Field id="r-order" label="Menu order" hint="Lower numbers first.">
            <input id="r-order" type="number" min={0} className="field min-h-11" value={r.menuOrder} onChange={(e) => set({ menuOrder: Number(e.target.value) || 0 })} />
          </Field>
          <label className="flex min-h-11 items-center gap-2 self-end text-sm font-bold">
            <input type="checkbox" className="size-5 accent-ink" checked={r.featured} onChange={(e) => set({ featured: e.target.checked })} data-featured />
            Featured on the hub
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field id="r-new" label="“New” badge until" hint="Set automatically on first publish (publish date + the “New” days in Settings).">
            <input id="r-new" type="date" className="field min-h-11" value={r.newUntil ?? ""} onChange={(e) => set({ newUntil: e.target.value || null })} />
          </Field>
          <Field id="r-updated" label="Last updated" hint="Moves to today when you upload a new file version. Change it by hand for copy-only updates.">
            <input id="r-updated" type="date" className="field min-h-11" value={r.lastUpdated ?? ""} onChange={(e) => set({ lastUpdated: e.target.value || null })} />
          </Field>
        </div>
        <p className="m-0 text-[15px] font-bold">Changelog</p>
        <RowsEditor id="changelog" rows={c.changelog} keys={["date", "version", "note"]} labels={{ date: "Date (YYYY-MM-DD)", version: "Version", note: "What changed" }} onChange={(changelog) => setC({ changelog })} addLabel="Add a changelog entry" />
      </Section>

      <Section title="SEO">
        <Field id="r-seo-title" label="SEO title *" hint="“| VA for BnB” is added automatically." error={err("seoTitle")} count={{ n: c.seoTitle.length, max: seoLimits.title }}>
          <input id="r-seo-title" className="field min-h-11" value={c.seoTitle} onChange={(e) => setC({ seoTitle: e.target.value })} />
        </Field>
        <Field id="r-seo-desc" label="Meta description *" error={err("seoDescription")} count={{ n: c.seoDescription.length, max: seoLimits.description }}>
          <textarea id="r-seo-desc" className="field" rows={3} value={c.seoDescription} onChange={(e) => setC({ seoDescription: e.target.value })} />
        </Field>
      </Section>

      <p className="m-0 text-[13px] text-muted" data-meta>
        Created {new Date(r.createdAt).toLocaleString("en-GB", { timeZone: "Europe/London" })} by {r.createdBy} · updated {new Date(r.updatedAt).toLocaleString("en-GB", { timeZone: "Europe/London" })} by {r.updatedBy} · {r.downloads} downloads (admin only)
      </p>
    </div>
  );
}

function FilesSection({ r, dirty, problem, onDone }: { r: Resource; dirty: boolean; problem?: string; onDone: (msg: string) => void }) {
  const [label, setLabel] = useState("");
  const [version, setVersion] = useState("");
  const [note, setNote] = useState("");
  const [pages, setPages] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const files = r.files.filter((f) => f.kind === "file");
  const current = new Set(currentFiles(r.files).map((f) => f.id));
  const labels = [...new Set(files.map((f) => f.formatLabel))];
  const hasEarlier = files.some((f) => f.formatLabel === (label || "PDF"));

  async function upload(form: HTMLFormElement) {
    setBusy(true);
    setMsg("Uploading…");
    const fd = new FormData(form);
    fd.set("resourceId", r.id);
    fd.set("kind", "file");
    try {
      const res = await fetch("/api/admin/resource-files", { method: "POST", body: fd });
      const j = (await res.json()) as { ok: boolean; message: string };
      setMsg(j.message);
      if (j.ok) {
        form.reset();
        setNote("");
        setVersion("");
        setPages("");
        onDone(j.message);
      }
    } catch {
      setMsg("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section title="Files *" id="files">
      {problem && <p className="m-0 text-sm font-bold text-brand">{problem}</p>}
      {files.length === 0 ? (
        <p className="m-0 text-sm text-muted">No files yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm" data-files>
            <thead>
              <tr className="text-left text-[12px] text-muted uppercase">
                <th className="py-1">Format</th>
                <th>Version</th>
                <th>Download name</th>
                <th>Size</th>
                <th>Pages / sheets</th>
                <th>Uploaded</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f: FileVersion) => (
                <tr key={f.id} className={cn("border-t border-line", !current.has(f.id) && "text-muted")} data-file={f.version} data-current={current.has(f.id) || undefined}>
                  <td className="py-2 font-bold">{f.formatLabel}</td>
                  <td>v{f.version}</td>
                  <td className="break-all">{f.filename}</td>
                  <td>{fileSize(f.size)}</td>
                  <td>{f.pages ?? "–"}</td>
                  <td>
                    {f.uploadedAt.slice(0, 10)} · {f.uploadedBy}
                  </td>
                  <td>{current.has(f.id) ? "Current (public)" : "Archived (not linked)"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <form
        className="grid gap-3 rounded-[14px] bg-cloud-2 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void upload(e.currentTarget);
        }}
        data-upload
      >
        <p className="m-0 text-[15px] font-bold">Upload a file or a new version</p>
        <p className="m-0 text-[13px] text-muted">PDF, Word (.docx), Excel (.xlsx), PowerPoint, CSV, ZIP or plain text (.txt), up to 25 MB. A new version archives the previous file with the same format label, moves “last updated” to today and adds your note to the changelog.</p>
        {dirty && <p className="m-0 text-[13px] font-bold text-brand">Save your other changes before uploading: the page reloads after an upload.</p>}
        <div className="grid gap-3 md:grid-cols-4">
          <Field id="up-file" label="File">
            <input id="up-file" name="file" type="file" required className="field min-h-11 min-w-0" accept=".pdf,.docx,.xlsx,.pptx,.csv,.zip,.txt" />
          </Field>
          <Field id="up-label" label="Format label" hint="e.g. PDF, Word, Excel">
            <input id="up-label" name="formatLabel" className="field min-h-11" list="up-labels" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="From the file type" />
            <datalist id="up-labels">
              {labels.map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
          </Field>
          <Field id="up-version" label="Version" hint={`Next: ${nextVersion(r.files, label || "PDF")}`}>
            <input id="up-version" name="version" className="field min-h-11" value={version} onChange={(e) => setVersion(e.target.value)} placeholder={nextVersion(r.files, label || "PDF")} />
          </Field>
          <Field id="up-pages" label="Pages / sheets" hint="Only if it can’t be read from the file.">
            <input id="up-pages" name="pages" inputMode="numeric" className="field min-h-11" value={pages} onChange={(e) => setPages(e.target.value)} />
          </Field>
        </div>
        <Field id="up-note" label={hasEarlier ? "Changelog note *" : "Changelog note"} hint={hasEarlier ? "What changed in this version?" : "Optional for the first version (“First version”)."}>
          <input id="up-note" name="note" className="field min-h-11" value={note} onChange={(e) => setNote(e.target.value)} required={hasEarlier} />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-ink min-h-11" disabled={busy || dirty} data-upload-submit>
            {busy ? "Uploading…" : "Upload"}
          </button>
          <span className="text-sm" role="status" data-upload-msg>
            {msg}
          </span>
        </div>
      </form>
    </Section>
  );
}

function PreviewsSection({ r, onDone }: { r: Resource; onDone: (msg: string) => void }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();
  const list = r.files.filter((f) => f.kind === "preview" && !f.archived).sort((a, b) => a.sortOrder - b.sortOrder);
  const [alts, setAlts] = useState<Record<string, string>>({});
  return (
    <Section title="Preview images">
      <p className="m-0 text-[13px] text-muted">Page images shown on cards and the resource page (PNG, JPG or WebP; A4 portrait works best, e.g. 1240×1754). Without one, a plain cover with the title is shown.</p>
      {list.length > 0 && (
        <ul className="m-0 grid list-none gap-2 p-0 md:grid-cols-2">
          {list.map((f, i) => (
            <li key={f.id} className="grid gap-2 rounded-[12px] border border-line p-3" data-preview-row>
              <span className="text-sm font-bold">
                {i + 1}. {f.filename} · {f.width}×{f.height}
              </span>
              <input aria-label={`Alt text for preview ${i + 1}`} className="field min-h-11" value={alts[f.id] ?? f.alt ?? ""} onChange={(e) => setAlts({ ...alts, [f.id]: e.target.value })} />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => start(async () => onDone((await savePreviewAction(f.id, alts[f.id] ?? f.alt ?? "", f.sortOrder)).message))}>
                  Save alt text
                </button>
                {i > 0 && (
                  <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() =>
                      start(async () => {
                        const prev = list[i - 1];
                        await savePreviewAction(f.id, f.alt ?? "", prev.sortOrder);
                        await savePreviewAction(prev.id, prev.alt ?? "", prev.sortOrder === f.sortOrder ? f.sortOrder + 1 : f.sortOrder);
                        onDone("Moved up.");
                      })
                    }>
                    Move up
                  </button>
                )}
                <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => start(async () => onDone((await removePreviewAction(f.id)).message))}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          setBusy(true);
          const fd = new FormData(form);
          fd.set("resourceId", r.id);
          fd.set("kind", "preview");
          try {
            const res = await fetch("/api/admin/resource-files", { method: "POST", body: fd });
            const j = (await res.json()) as { ok: boolean; message: string };
            setMsg(j.message);
            if (j.ok) {
              form.reset();
              onDone(j.message);
            }
          } catch {
            setMsg("Upload failed.");
          } finally {
            setBusy(false);
          }
        }}
        data-preview-upload
      >
        <Field id="pv-file" label="Image">
          <input id="pv-file" name="file" type="file" required accept=".png,.jpg,.jpeg,.webp" className="field min-h-11 min-w-0" />
        </Field>
        <Field id="pv-alt" label="Alt text">
          <input id="pv-alt" name="alt" className="field min-h-11" placeholder="e.g. Page 1: kitchen and bathroom tasks" />
        </Field>
        <button type="submit" className="btn btn-outline min-h-11" disabled={busy}>
          {busy ? "Uploading…" : "Add preview"}
        </button>
        <span className="text-sm" role="status">
          {msg}
        </span>
      </form>
    </Section>
  );
}

/** Template resources: the message cards, placeholder guide and checklist, edited as JSON (checked when saved). */
function TemplatesField({ value, onChange }: { value: Resource["content"]["templates"]; onChange: (v: Resource["content"]["templates"]) => void }) {
  const [text, setText] = useState(value ? JSON.stringify(value, null, 2) : "");
  const [error, setError] = useState("");
  return (
    <Section title="Template messages (template resources only)">
      <p className="m-0 text-[13px] text-muted">
        The copyable cards on the page: messages and replies, the placeholder guide, the “Before you switch them on” list and the “Fill in your details” fields. Leave empty for other resources. Edit carefully: each message’s <code>text</code> is exactly what visitors copy. Rebuild and upload the files after changing the words, so they match.
      </p>
      <textarea
        aria-label="Template messages (JSON)"
        className="field font-mono text-[12px]"
        rows={value ? 14 : 3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (!text.trim()) {
            setError("");
            onChange(null);
            return;
          }
          try {
            onChange(JSON.parse(text));
            setError("");
          } catch {
            setError("That isn’t valid JSON, so it hasn’t been changed.");
          }
        }}
        data-templates-json
      />
      {error && <p className="m-0 text-sm font-bold text-brand">{error}</p>}
      {value && <p className="m-0 text-[13px] text-muted">{value.messages.length} messages and replies · {value.placeholders.length} placeholders · {value.beforeList.length} checklist items</p>}
    </Section>
  );
}
