import { currentFiles, fileSize } from "@/lib/resources/logic";
import { allSteps, nationNote, stepLinks } from "@/lib/resources/packs/plan";
import { downloadPath, type Resource } from "@/lib/resources/types";
import { PackPlanner, type PlannerStep } from "./PackPlanner";
import { TrackedDownload } from "./PackParts";

/**
 * A pack-format resource made of its own items (e.g. the Fire safety pack):
 * the warning box, Personalise (nation notes from the Rules Hub), "Who this
 * guidance fits", the routine with on-device progress, and What's inside with
 * each item's own downloads.
 */
export function PackResource({ r }: { r: Resource }) {
  const p = r.content.pack!;
  const files = currentFiles(r.files);
  const byLabel = (label: string) => files.find((f) => f.formatLabel === label) ?? null;
  const itemFor = (ref: string) => p.items.find((i) => `item:${i.key}` === ref);
  const steps: PlannerStep[] = p.plan
    ? allSteps(p.plan).map((st) => {
        const item = itemFor(st.refs[0]);
        if (item) {
          const f = byLabel(item.files[0]);
          return { n: st.n, stage: st.stage, title: st.title, titleHref: `#item-${item.key}`, why: st.why, kind: st.kind, time: st.time, soon: !f, fallback: null, nationNote: false, buttons: [{ label: st.labels[0] ?? "Download", href: f ? downloadPath(r.slug, f.id) : null, action: "download" as const, live: !!f }] };
        }
        const links = stepLinks(st, []);
        return { n: st.n, stage: st.stage, title: st.title, titleHref: links[0]?.href ?? null, why: st.why, kind: st.kind, time: st.time, soon: links.some((l) => !l.live), fallback: null, nationNote: false, buttons: links.map((l) => ({ label: l.label, href: l.href, action: "open" as const, live: l.live })) };
      })
    : [];
  return (
    <div className="wrap grid max-w-[1080px] grid-cols-[minmax(0,1fr)] gap-10 pt-12" data-pack-resource>
      {p.warning && (
        <p className="m-0 rounded-[18px] border-2 border-coral bg-white px-5 py-4 text-[16px] leading-[1.5] font-bold text-ink" role="note" data-pack-warning>
          {p.warning}
        </p>
      )}
      {p.plan && (
        <PackPlanner
          slug={r.slug}
          intro={p.plan.intro}
          stages={p.plan.stages.map((s) => s.title)}
          steps={steps}
          nations={p.nations.map((n) => nationNote(n))}
          doneText={p.plan.doneText}
          planTitle={p.planTitle || "Your fire safety routine, step by step"}
          eyebrow="Routine"
          pickerHint={p.pickerHint || "Choose a nation to see its fire safety notes, from our UK Rules Hub. Remembered on this device only."}
          noteInPicker
          between={
            p.fits ? (
              <section aria-labelledby="fits" className="rounded-[20px] border border-sand-line bg-white p-5 md:p-6" data-fits>
                <h2 id="fits" className="m-0 mb-2 text-[20px] font-extrabold">
                  {p.fitsTitle}
                </h2>
                <p className="m-0 text-[15.5px] leading-[1.6] text-body">{p.fits}</p>
              </section>
            ) : null
          }
        />
      )}
      <section aria-labelledby="inside" data-section="inside">
        <h2 id="inside" className="m-0 mb-4 text-[24px] font-extrabold tracking-[-0.5px]">
          What’s inside
        </h2>
        <div className="max-w-full overflow-x-auto rounded-[16px] border border-sand-line bg-white" data-scroll-box tabIndex={0} role="region" aria-label="What’s inside, scroll sideways on small screens">
          <table className="w-full min-w-[760px] border-collapse text-left text-[14.5px]" data-inside-table>
            <thead>
              <tr className="bg-sand text-[13px]">
                {["Item", "What it’s for", "Version", "Size", "Download"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 font-extrabold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.items.map((it, i) => {
                const fs = it.files.map(byLabel).filter((f) => f !== null);
                return (
                  <tr key={it.key} id={`item-${it.key}`} className="scroll-mt-24 border-t border-sand-line align-top" data-inside-row={it.key}>
                    <th scope="row" className="px-4 py-3 font-bold">
                      <span className="text-muted">{String(i + 1).padStart(2, "0")}.</span> {it.title}
                    </th>
                    <td className="px-4 py-3 leading-[1.5] text-body">{it.what}</td>
                    <td className="px-4 py-3 text-body" data-inside-version>
                      {fs[0] ? `v${fs[0].version}` : ""}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-body">{fs.map((f) => fileSize(f.size)).join(" · ")}</td>
                    <td className="grid min-w-[180px] gap-2 px-4 py-3 whitespace-nowrap">
                      {fs.length ? fs.map((f) => <TrackedDownload key={f.id} slug={r.slug} format={f.formatLabel} href={downloadPath(r.slug, f.id)} label={f.formatLabel.replace(/^.*\((\w+)\)$/, "Download ($1)")} name={it.title} />) : <span className="text-[13px] font-bold text-muted">Coming soon</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
