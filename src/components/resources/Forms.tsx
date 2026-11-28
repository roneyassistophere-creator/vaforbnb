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
export function EmailSignup({ slug, consent, button, label, event, className, id }: { slug: string; consent: string; button: string; label: string; event: "updates_signup" | "resource_downloaded"; className?: string; id: string }) {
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
      <label htmlFor={`${id}-email`} className="text-[14px] font-bold">
        {label}
      </label>
      <input id={`${id}-email`} type="email" autoComplete="email" className="field min-h-12" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="flex items-start gap-2.5 text-[13.5px] leading-[1.5]">
        <input type="checkbox" className="mt-0.5 size-5 flex-none accent-ink" checked={agree} onChange={(e) => setAgree(e.target.checked)} data-consent />
        <span>{consent}</span>
      </label>
      <Honeypot value={hp} onChange={setHp} />
      <button type="submit" className="btn btn-ink min-h-12 justify-self-start" disabled={state.kind === "sending"}>
        {button}
      </button>
      <p className={cn("m-0 text-[13.5px]", state.kind === "error" ? "font-bold text-brand" : "text-body")} role="status" data-signup-msg>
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
      className="relative grid gap-3 rounded-[20px] border border-sand-line bg-white p-6 md:p-7"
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
      <h2 className="m-0 text-[22px] font-extrabold">Request a resource</h2>
      <p className="m-0 text-[14px] text-body">Missing a checklist or template you need every week? Tell us.</p>
      <label htmlFor="rq-idea" className="text-[14px] font-bold">
        Resource idea
      </label>
      <input id="rq-idea" className="field min-h-12" value={idea} onChange={(e) => setIdea(e.target.value)} aria-invalid={state.field === "idea" || undefined} placeholder="e.g. Pet policy template" />
      <label htmlFor="rq-email" className="text-[14px] font-bold">
        Email (optional, so we can tell you when it’s ready)
      </label>
      <input id="rq-email" type="email" autoComplete="email" className="field min-h-12" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={state.field === "email" || undefined} />
      <label htmlFor="rq-message" className="text-[14px] font-bold">
        Message (optional)
      </label>
      <textarea id="rq-message" className="field" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      <Honeypot value={hp} onChange={setHp} />
      <p className="m-0 text-[12.5px] text-muted">We only use your email to reply about this request, and delete it when the request is closed.</p>
      <button type="submit" className="btn btn-coral min-h-12 justify-self-start" disabled={state.kind === "sending"}>
        Send request
      </button>
      <p className={cn("m-0 text-[14px]", state.kind === "error" ? "font-bold text-brand" : "text-body")} role="status" data-request-msg>
        {state.msg}
      </p>
    </form>
  );
}
