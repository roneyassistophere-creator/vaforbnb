"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveResourceSettingsAction } from "@/app/admin/resourceActions";
import { jobOrder, jobs, type ResourceSettings } from "@/lib/resources/types";
import { Field, RowsEditor, Section } from "./fields";

export function ResourceSettingsForm({ initial, tools }: { initial: ResourceSettings; tools: { value: string; label: string }[] }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const toggle = (k: "sectionLive" | "menuNewTab" | "showComingSoon" | "emailToMe" | "updatesSignup", label: string, hint: string) => (
    <label className="flex min-h-11 items-start gap-3 text-sm">
      <input type="checkbox" className="mt-0.5 size-5 flex-none accent-ink" checked={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.checked })} data-setting={k} />
      <span>
        <strong>{label}</strong>
        <span className="block text-muted">{hint}</span>
      </span>
    </label>
  );
  const toolPicker = (k: "popularTools" | "pairTools", max: number) => (
    <div className="flex flex-wrap gap-2">
      {tools.map((t) => (
        <label key={t.value} className="flex min-h-11 items-center gap-2 rounded-[10px] border border-line px-3 text-sm">
          <input type="checkbox" className="size-5 accent-ink" checked={s[k].includes(t.value)} disabled={!s[k].includes(t.value) && s[k].length >= max} onChange={(e) => setS({ ...s, [k]: e.target.checked ? [...s[k], t.value] : s[k].filter((x) => x !== t.value) })} />
          {t.label}
        </label>
      ))}
    </div>
  );
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveResourceSettingsAction(s);
          setMsg(r.message);
          if (r.ok) router.refresh();
        });
      }}
      data-resource-settings
    >
      <Section title="Section and menu">
        {toggle("sectionLive", "Section live", "Shows “Free resources” in the main menu and lets search engines index the pages. Until at least one resource is published, the menu item stays hidden and the pages stay out of search.")}
        {toggle("showComingSoon", "Show “Coming soon” for resources not published yet", "Drafts appear in the hub and menu by name only, not linked, so visitors (and you) can see what’s on the way. Archived resources never show.")}
        {toggle("menuNewTab", "Menu resource links open in a new tab", "Hub, tool and UK Rules Hub links always open in the same tab.")}
        <div className="grid gap-4 md:grid-cols-2">
          <Field id="st-new" label="“New” badge days" hint="From the first publish.">
            <input id="st-new" type="number" min={0} max={365} className="field min-h-11" value={s.newDays} onChange={(e) => setS({ ...s, newDays: Number(e.target.value) })} />
          </Field>
          <Field id="st-upd" label="“Updated” badge window (days)">
            <input id="st-upd" type="number" min={0} max={365} className="field min-h-11" value={s.updatedDays} onChange={(e) => setS({ ...s, updatedDays: Number(e.target.value) })} />
          </Field>
        </div>
        <Field id="st-band-l" label="Menu bottom band: left text">
          <input id="st-band-l" className="field min-h-11" value={s.bandLeft} onChange={(e) => setS({ ...s, bandLeft: e.target.value })} />
        </Field>
        <Field id="st-band-r" label="Menu bottom band: UK Rules Hub link text">
          <input id="st-band-r" className="field min-h-11" value={s.bandRight} onChange={(e) => setS({ ...s, bandRight: e.target.value })} />
        </Field>
        <p className="m-0 text-[15px] font-bold">“Popular free tools” in the menu (up to 6)</p>
        {toolPicker("popularTools", 6)}
      </Section>

      <Section title="Hub page">
        <Field id="st-h1" label="Hero H1">
          <input id="st-h1" className="field min-h-11" value={s.hero.h1} onChange={(e) => setS({ ...s, hero: { ...s.hero, h1: e.target.value } })} />
        </Field>
        <Field id="st-answer" label="Hero short answer">
          <textarea id="st-answer" className="field" rows={3} value={s.hero.answer} onChange={(e) => setS({ ...s, hero: { ...s.hero, answer: e.target.value } })} />
        </Field>
        <Field id="st-search" label="Search box placeholder">
          <input id="st-search" className="field min-h-11" value={s.hero.searchPlaceholder} onChange={(e) => setS({ ...s, hero: { ...s.hero, searchPlaceholder: e.target.value } })} />
        </Field>
        <p className="m-0 text-[15px] font-bold">“Pair it with a free tool” (4)</p>
        {toolPicker("pairTools", 4)}
        <p className="m-0 text-[15px] font-bold">FAQ</p>
        <RowsEditor id="hub-faq" rows={s.faq} keys={["q", "a"]} labels={{ q: "Question", a: "Answer" }} wide="a" onChange={(faq) => setS({ ...s, faq })} addLabel="Add a question" />
      </Section>

      <Section title="Job pages">
        {jobOrder.map((k) => (
          <div key={k} className="grid gap-2 md:grid-cols-[1fr_2fr]">
            <Field id={`st-jt-${k}`} label={`${jobs[k].t}: title`}>
              <input id={`st-jt-${k}`} className="field min-h-11" value={s.jobPages[k].title} onChange={(e) => setS({ ...s, jobPages: { ...s.jobPages, [k]: { ...s.jobPages[k], title: e.target.value } } })} />
            </Field>
            <Field id={`st-ji-${k}`} label="Intro">
              <textarea id={`st-ji-${k}`} className="field" rows={2} value={s.jobPages[k].intro} onChange={(e) => setS({ ...s, jobPages: { ...s.jobPages, [k]: { ...s.jobPages[k], intro: e.target.value } } })} />
            </Field>
          </div>
        ))}
      </Section>

      <Section title="Email options">
        {toggle("emailToMe", "“Email it to me” on resource pages", "Leave off until an email service is connected: no email can be sent yet. The download never depends on it.")}
        {toggle("updatesSignup", "“Email me when resources are updated” on the hub", "Stores only the email, consent text and time, through the existing lead capture.")}
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-coral min-h-11" disabled={pending} data-save-settings>
          {pending ? "Saving…" : "Save settings"}
        </button>
        <span className="text-sm" role="status">
          {msg}
        </span>
      </div>
    </form>
  );
}
