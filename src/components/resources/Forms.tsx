"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { trackResource } from "@/lib/resources/analytics";

/** Honeypot: hidden from people (and screen readers); bots fill it in. */
const Honeypot = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
    <label>
      Website
      <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} name="website" />
    </label>
  </div>
);

/**
 * Optional email through the existing lead capture (/api/leads): only the
 * email, the slug, the consent wording and the time are stored. The consent
 * box starts unticked, and nothing else depends on it.
 */
export function EmailSignup({ slug, consent, button, label, event, className, id, dark }: { slug: string; consent: string; button: string; label: string; event: "updates_signup" | "resource_downloaded"; className?: string; id: string; /** On a navy panel. */ dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(false);
  const [hp, setHp] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg: string }>({ kind: "idle", msg: "" });
  return (
    <form
      className={cn("relative grid gap-2.5", className)}
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setState({ kind: "error", msg: "Enter your email address." });
        if (!agree) return setState({ kind: "error", msg: "Tick the box to agree, or leave it: the download works without it." });
        setState({ kind: "sending", msg: "Sending…" });
        try {
          const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), toolSlug: slug, consentText: consent, timestamp: new Date().toISOString(), website: hp }) });
          if (!res.ok) throw new Error(String(res.status));
          if (event === "updates_signup") trackResource("updates_signup");
          setState({ kind: "ok", msg: "Thanks. You’re on the list." });
          setEmail("");
          setAgree(false);
        } catch {
          setState({ kind: "error", msg: "Couldn’t send right now. Please try again later." });
        }
      }}
      data-email-signup={id}
    >
      <label htmlFor={`${id}-email`} className="text-[14px] font-medium">
        {label}
      </label>
      <input id={`${id}-email`} type="email" autoComplete="email" className={cn("w-full min-h-[52px] rounded-2xl bg-grey-50 px-5 text-[16px] text-navy ring-1 ring-grey-200 outline-none transition-shadow placeholder:text-grey-400 focus:bg-white focus:ring-2 focus:ring-navy", dark && "bg-white/10 text-white ring-white/15 focus:bg-white/10 focus:ring-white")} value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="flex items-start gap-2.5 text-[13.5px] leading-[1.5]">
        <input type="checkbox" className="mt-0.5 size-5 flex-none accent-[#14212B]" checked={agree} onChange={(e) => setAgree(e.target.checked)} data-consent />
        <span>{consent}</span>
      </label>
      <Honeypot value={hp} onChange={setHp} />
      <button type="submit" className={cn("ui-btn justify-self-start", dark ? "ui-btn-pink" : "ui-btn-primary")} disabled={state.kind === "sending"}>
        {button}
      </button>
      <p className={cn("m-0 text-[13.5px]", state.kind === "error" ? "font-semibold text-pink" : dark ? "text-grey-400" : "text-grey-500")} role="status" data-signup-msg>
        {state.msg}
      </p>
    </form>
  );
}

/** "Request a resource": checked on the server, with a honeypot and a rate limit. Goes to the admin inbox. */
export function RequestForm() {
  const [idea, setIdea] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg: string; field?: string }>({ kind: "idle", msg: "" });
  return (
    <form
      className="relative grid gap-3 rounded-[28px] bg-white p-8 md:p-10"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        setState({ kind: "sending", msg: "Sending…" });
        try {
          const res = await fetch("/api/resource-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idea, email, message, website: hp }) });
          const j = (await res.json()) as { ok: boolean; error?: string; field?: string };
          if (!j.ok) return setState({ kind: "error", msg: j.error ?? "Please check the form.", field: j.field });
          trackResource("request_sent");
          setState({ kind: "ok", msg: "Thanks. We read every request and add the most useful ones." });
          setIdea("");
          setEmail("");
          setMessage("");
        } catch {
          setState({ kind: "error", msg: "Couldn’t send right now. Please try again later." });
        }
      }}
      data-request-form
    >
      <h2 className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.03em] text-navy">Request a resource</h2>
      <p className="m-0 mb-3 text-[15px] text-grey-500">Missing a checklist or template you need every week? Tell us.</p>
      <label htmlFor="rq-idea" className="text-[14px] font-medium text-navy">
        Resource idea
      </label>
      <input id="rq-idea" className="w-full min-h-[52px] rounded-2xl bg-grey-50 px-5 text-[16px] text-navy ring-1 ring-grey-200 outline-none transition-shadow placeholder:text-grey-400 focus:bg-white focus:ring-2 focus:ring-navy" value={idea} onChange={(e) => setIdea(e.target.value)} aria-invalid={state.field === "idea" || undefined} placeholder="e.g. Pet policy template" />
      <label htmlFor="rq-email" className="mt-2 text-[14px] font-medium text-navy">
        Email (optional, so we can tell you when it’s ready)
      </label>
      <input id="rq-email" type="email" autoComplete="email" className="w-full min-h-[52px] rounded-2xl bg-grey-50 px-5 text-[16px] text-navy ring-1 ring-grey-200 outline-none transition-shadow placeholder:text-grey-400 focus:bg-white focus:ring-2 focus:ring-navy" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={state.field === "email" || undefined} />
      <label htmlFor="rq-message" className="mt-2 text-[14px] font-medium text-navy">
        Message (optional)
      </label>
      <textarea id="rq-message" className="w-full min-h-[52px] rounded-2xl bg-grey-50 px-5 text-[16px] text-navy ring-1 ring-grey-200 outline-none transition-shadow placeholder:text-grey-400 focus:bg-white focus:ring-2 focus:ring-navy resize-y py-3" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      <Honeypot value={hp} onChange={setHp} />
      <p className="m-0 text-[12.5px] text-grey-500">We only use your email to reply about this request, and delete it when the request is closed.</p>
      <button type="submit" className="ui-btn ui-btn-primary mt-2 justify-self-start" disabled={state.kind === "sending"}>
        Send request
      </button>
      <p className={cn("m-0 text-[14px]", state.kind === "error" ? "font-semibold text-pink" : "text-grey-500")} role="status" data-request-msg>
        {state.msg}
      </p>
    </form>
  );
}
