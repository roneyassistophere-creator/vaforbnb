"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { checkContent, findCodes, fixCodes, getPath, newGuideId, validPostcode, type Content, type GuideData, type Place, type SectionId } from "@/lib/tools/welcome-guide";

export type SetPath = (path: string, value: unknown) => void;
type P = { d: GuideData; set: SetPath; c: Content };

/** Inline warnings for one piece of text: codes (with the fix) and wording. */
function Warnings({ text, path, set, c, section }: { text: string; path: string; set: SetPath; c: Content; section: SectionId }) {
  const codes = findCodes(text, c.checks);
  const words = checkContent(text, c, { section, field: path });
  if (!codes.length && !words.length) return null;
  return (
    <div className="grid gap-1" data-field-warning={path}>
      {codes.length > 0 && (
        <p className="m-0 flex flex-wrap items-center gap-2 rounded-[10px] bg-coral-50 px-3 py-2 text-[13px]" data-code-warning>
          <span aria-hidden="true" className="font-extrabold text-brand">
            ✕
          </span>
          <span>{c.checks.codeMessage}</span>
          <button type="button" className="min-h-11 rounded-[8px] border border-ink bg-white px-3 font-bold" onClick={() => set(path, fixCodes(text, c.checks))} data-fix-code>
            Replace with “{c.checks.codeReplacement}”
          </button>
        </p>
      )}
      {words.map((w) => (
        <p key={w.type} className={cn("m-0 rounded-[10px] px-3 py-2 text-[13px]", w.severity === "blocking" ? "bg-coral-50" : "bg-amber-25")} data-word-warning={w.type}>
          <span aria-hidden="true">{w.severity === "blocking" ? "✕ " : "⚠ "}</span>
          {w.message}
        </p>
      ))}
    </div>
  );
}

function Field({ label, hint, id, children }: { label: string; hint?: string; id: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      {hint && <p className="m-0 text-[12px] text-muted">{hint}</p>}
      {children}
    </div>
  );
}

function Text({ d, set, c, path, label, hint, id, area, section, max = 600, type = "text" }: P & { path: string; label: string; hint?: string; id?: string; area?: boolean; section: SectionId; max?: number; type?: string }) {
  const auto = useId();
  const fid = id ?? auto;
  const v = String(getPath(d, path) ?? "");
  return (
    <Field label={label} hint={hint} id={fid}>
      {area ? <textarea id={fid} rows={3} maxLength={max} className="field min-h-[88px] p-3 text-[15px]" value={v} onChange={(e) => set(path, e.target.value)} /> : <input id={fid} type={type} maxLength={max} className="field min-h-12" value={v} onChange={(e) => set(path, e.target.value)} />}
      <Warnings text={v} path={path} set={set} c={c} section={section} />
    </Field>
  );
}

function Select({ d, set, path, label, options, id, hint }: Omit<P, "c"> & { path: string; label: string; options: { value: string; label: string }[]; id?: string; hint?: string }) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} id={fid} hint={hint}>
      <select id={fid} className="field min-h-12" value={String(getPath(d, path) ?? "")} onChange={(e) => set(path, e.target.value)}>
        <option value="">Choose…</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Check({ d, set, path, label, id }: Omit<P, "c"> & { path: string; label: string; id?: string }) {
  return (
    <label className="flex min-h-11 items-center gap-2.5 text-sm font-bold">
      <input id={id} type="checkbox" className="size-5 accent-ink" checked={!!getPath(d, path)} onChange={(e) => set(path, e.target.checked)} />
      {label}
    </label>
  );
}

/** A list of short lines (steps, tasks, bins), with add, remove and reorder buttons. */
function Lines({ d, set, c, path, label, max, id, section, addLabel, ordered }: P & { path: string; label: string; max: number; id: string; section: SectionId; addLabel: string; ordered?: boolean }) {
  const xs = (getPath(d, path) as string[]) ?? [];
  const put = (next: string[]) => set(path, next);
  return (
    <fieldset className="m-0 grid gap-2 border-none p-0" id={id} tabIndex={-1}>
      <legend className="mb-1 p-0 text-sm font-bold">{label}</legend>
      {xs.map((x, i) => (
        <div key={i} className="grid gap-1">
          <div className="flex items-center gap-2">
            {ordered && <span className="w-5 text-sm font-bold text-muted">{i + 1}.</span>}
            <input aria-label={`${label} ${i + 1}`} className="field min-h-12 min-w-0 flex-1" maxLength={c.limits.short * 2} value={x} onChange={(e) => put(xs.map((y, j) => (j === i ? e.target.value : y)))} />
            <button type="button" aria-label={`Remove ${label.toLowerCase()} ${i + 1}`} className="grid min-h-11 min-w-11 place-items-center rounded-[10px] border border-line" onClick={() => put(xs.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
          <Warnings text={x} path={`${path}.${i}`} set={set} c={c} section={section} />
        </div>
      ))}
      {xs.length < max ? (
        <button type="button" className="min-h-11 justify-self-start text-sm font-bold underline" onClick={() => put([...xs, ""])}>
          + {addLabel}
        </button>
      ) : (
        <p className="m-0 text-[12px] text-muted">Up to {max}.</p>
      )}
    </fieldset>
  );
}

const opts = (xs: string[]) => xs.map((x) => ({ value: x, label: x[0].toUpperCase() + x.slice(1) }));
const g2 = "grid gap-4 sm:grid-cols-2";

export function SectionForm({ id, d, set, c, photo, onPhoto, photoError }: P & { id: SectionId; photo: string | null; onPhoto: (f: File | null) => void; photoError: string }) {
  const p = { d, set, c };
  switch (id) {
    case "cover":
      return (
        <div className="grid gap-4">
          <div className={g2}>
            <Text {...p} section="cover" path="cover.propertyName" label="Property name (required)" id="wg-propertyName" max={80} />
            <Text {...p} section="cover" path="cover.hostName" label="Your name or team name" id="wg-hostName" max={80} />
          </div>
          <Select d={d} set={set} path="nation" label="Which nation is the property in? (required)" id="wg-nation" hint="Sets the right emergency numbers." options={c.nations.map((n) => ({ value: n.id, label: n.label }))} />
          <fieldset className="m-0 border-none p-0">
            <legend className="mb-2 p-0 text-sm font-bold">Welcome message tone</legend>
            <div className="flex flex-wrap gap-2">
              {(["friendly", "professional"] as const).map((t) => (
                <label key={t} className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line px-4 text-sm font-semibold has-checked:border-ink has-checked:bg-sand">
                  <input
                    type="radio"
                    name="wg-tone"
                    className="size-4 accent-ink"
                    checked={d.cover.tone === t}
                    onChange={() => {
                      set("cover.tone", t);
                      if (Object.values(c.starter.welcome).includes(d.cover.welcome)) set("cover.welcome", c.starter.welcome[t]);
                    }}
                  />
                  {t === "friendly" ? "Friendly" : "Professional"}
                </label>
              ))}
            </div>
          </fieldset>
          <Text {...p} section="cover" path="cover.welcome" label="Welcome message" hint="{propertyName} and {hostName} fill in automatically." id="wg-welcome" area />
          <div className="grid gap-2">
            <label htmlFor="wg-photo" className="text-sm font-bold">
              Cover photo (optional)
            </label>
            <p className="m-0 text-[12px] text-muted">Kept on this device and never uploaded. Cropped to fit the cover.</p>
            <input id="wg-photo" type="file" accept="image/*" className="min-h-11 text-sm" onChange={(e) => onPhoto(e.target.files?.[0] ?? null)} />
            {photoError && <p className="m-0 text-sm font-bold text-brand">{photoError}</p>}
            {photo && d.cover.photo && (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL */}
                <img src={photo} alt="Your cover photo" className="h-16 w-24 rounded-[8px] object-cover" />
                <button type="button" className="min-h-11 text-sm font-bold underline" onClick={() => onPhoto(null)}>
                  Remove photo
                </button>
              </div>
            )}
          </div>
        </div>
      );
    case "quick":
      return (
        <div className="grid gap-3">
          <p className="m-0 text-sm text-ink-copy">Built from your other sections. Change a line here only if you want it to read differently on the Quick facts page.</p>
          {(
            [
              ["wifi", "Wi-Fi"],
              ["checkIn", "Check-in"],
              ["checkOut", "Check-out"],
              ["quiet", "Quiet hours"],
              ["bins", "Bin day"],
              ["contactHours", "Contact hours"],
              ["supermarket", "Nearest supermarket"],
              ["station", "Nearest station"],
            ] as const
          ).map(([k, label]) => (
            <Text key={k} {...p} section="quick" path={`quick.overrides.${k}`} label={`${label} (optional override)`} max={160} />
          ))}
          <p className="m-0 text-[13px] text-muted">The emergency line and the full address always come from the Safety section.</p>
        </div>
      );
    case "arrival":
      return (
        <div className="grid gap-4">
          <div className={g2}>
            <Text {...p} section="arrival" path="arrival.checkInTime" label="Check-in time" type="time" id="wg-checkInTime" />
            <Select d={d} set={set} path="arrival.accessMethod" label="How guests get in" id="wg-accessMethod" options={opts(c.accessMethods)} hint="The guide says “Your code is in your arrival message”. Codes are never printed." />
          </div>
          <Lines {...p} section="arrival" path="arrival.steps" label="Arrival step" max={c.limits.arrivalSteps} id="wg-steps" addLabel="Add a step" ordered />
          <Text {...p} section="arrival" path="arrival.parking" label="Parking" id="wg-parking" area />
          <Check d={d} set={set} path="arrival.noParking" label="There's no parking at the property" />
          <div className={g2}>
            <Text {...p} section="arrival" path="arrival.floorLift" label="Floor and lift" max={120} />
            <Text {...p} section="arrival" path="arrival.luggage" label="Luggage notes" max={200} />
          </div>
        </div>
      );
    case "wifi":
      return (
        <div className="grid gap-4">
          <div className={g2}>
            <Text {...p} section="wifi" path="wifi.name" label="Wi-Fi name" id="wg-wifiName" max={64} />
            <Text {...p} section="wifi" path="wifi.password" label="Wi-Fi password" hint="Fine to print inside the property." max={64} />
          </div>
          <div className={g2}>
            <Select d={d} set={set} path="wifi.security" label="Security type" options={c.securityTypes.map((x) => ({ value: x, label: x === "none" ? "None (open network)" : x }))} />
            <Text {...p} section="wifi" path="wifi.router" label="Where the router is" max={120} />
          </div>
          <Check d={d} set={set} path="wifi.hidden" label="The network is hidden" />
          <Text {...p} section="wifi" path="wifi.drops" label="If the Wi-Fi drops" area />
          <Text {...p} section="wifi" path="wifi.tv" label="TV and streaming" hint="No account passwords. The guide asks guests to log out of their own accounts." area />
        </div>
      );
    case "heating":
      return (
        <div className="grid gap-4">
          <div className={g2}>
            <Select d={d} set={set} path="heating.type" label="Heating type" options={opts(c.heatingTypes)} />
            <Text {...p} section="heating" path="heating.thermostat" label="Where the thermostat is" max={120} />
          </div>
          <Text {...p} section="heating" path="heating.howTo" label="How to use the heating" id="wg-howTo" area />
          <Text {...p} section="heating" path="heating.hotWater" label="Hot water (boiler, cylinder, timer)" id="wg-hotWater" area />
          <div className="grid gap-4 sm:grid-cols-3">
            <Text {...p} section="heating" path="heating.fuseBox" label="Fuse box location" max={120} />
            <Text {...p} section="heating" path="heating.stopcock" label="Stopcock location" max={120} />
            <Text {...p} section="heating" path="heating.gasShutoff" label="Gas shut-off location" max={120} />
          </div>
        </div>
      );
    case "kitchen":
      return (
        <div className="grid gap-4">
          <fieldset className="m-0 grid gap-2 border-none p-0" id="wg-appliances" tabIndex={-1}>
            <legend className="mb-1 p-0 text-sm font-bold">Appliances (tick what you have)</legend>
            {c.appliances.map((a) => {
              const on = !!d.kitchen.appliances[a.id]?.on;
              return (
                <div key={a.id} className="grid gap-1 sm:grid-cols-[180px_1fr] sm:items-center">
                  <label className="flex min-h-11 items-center gap-2.5 text-sm font-bold">
                    <input type="checkbox" className="size-5 accent-ink" checked={on} onChange={(e) => set(`kitchen.appliances.${a.id}`, { on: e.target.checked, note: d.kitchen.appliances[a.id]?.note ?? "" })} data-appliance={a.id} />
                    {a.label}
                  </label>
                  {on && <input aria-label={`${a.label}: one-line instruction`} placeholder="One-line instruction (optional)" className="field min-h-11" maxLength={160} value={d.kitchen.appliances[a.id]?.note ?? ""} onChange={(e) => set(`kitchen.appliances.${a.id}`, { on: true, note: e.target.value })} />}
                </div>
              );
            })}
          </fieldset>
          {d.kitchen.appliances.hob?.on && <Select d={d} set={set} path="kitchen.hob" label="Hob type" options={opts(c.hobTypes)} />}
          <Text {...p} section="kitchen" path="kitchen.spares" label="Where to find spares" hint="Dishwasher tablets, bin bags, toilet roll, linen, towels." area />
        </div>
      );
    case "bins":
      return (
        <div className="grid gap-4">
          <Lines {...p} section="bins" path="bins.whatGoesWhere" label="What goes where" max={8} id="wg-whatGoesWhere" addLabel="Add a line" />
          <div className={g2}>
            <Text {...p} section="bins" path="bins.location" label="Where the bins are" max={160} />
            <Text {...p} section="bins" path="bins.days" label="Collection day(s)" id="wg-days" max={120} />
          </div>
          <Check d={d} set={set} path="bins.overfill" label="Add “please don't overfill the bins”" />
        </div>
      );
    case "rules":
      return (
        <div className="grid gap-4">
          {d.rules.imported ? (
            <div className="grid gap-2 rounded-[12px] bg-green-25 p-3 text-sm" data-rules-imported>
              <b>House rules imported ({d.rules.imported.reduce((a, s) => a + s.lines.length, 0)} rules).</b>
              <span>Edit them in the House rules generator and import again, or switch to the short form.</span>
              <button type="button" className="min-h-11 justify-self-start font-bold underline" onClick={() => set("rules.imported", null)}>
                Use the short form instead
              </button>
            </div>
          ) : (
            <>
              <div className={g2}>
                <Text {...p} section="rules" path="rules.checkIn" label="Check-in from" type="time" id="wg-checkIn" />
                <Text {...p} section="rules" path="rules.checkOut" label="Check-out by" type="time" />
                <Text {...p} section="rules" path="rules.maxGuests" label="Maximum guests" max={3} />
                <Text {...p} section="rules" path="rules.smoking" label="Smoking" max={120} />
                <Text {...p} section="rules" path="rules.quietFrom" label="Quiet hours from" type="time" />
                <Text {...p} section="rules" path="rules.quietTo" label="Quiet hours until" type="time" />
              </div>
              <Text {...p} section="rules" path="rules.pets" label="Pets" hint="“Assistance dogs are always welcome” is always added." max={160} />
            </>
          )}
          <p className="m-0 text-[13px] text-muted">“{c.starter.noParties}” and “{c.starter.assistanceDogs}” are always included.</p>
        </div>
      );
    case "safety":
      return (
        <div className="grid gap-4">
          <p className="m-0 rounded-[12px] bg-fog px-3 py-2 text-[13px]">
            <b>Always included.</b> Emergency numbers come from your nation (set on the Cover). The full address and postcode help guests direct emergency services.
          </p>
          <Text {...p} section="safety" path="safety.address" label="Full address (required)" id="wg-address" area max={200} />
          <Text {...p} section="safety" path="safety.postcode" label="Postcode (required)" id="wg-postcode" max={10} />
          {d.safety.postcode.trim() && !validPostcode(d.safety.postcode) && <p className="m-0 text-[13px] font-bold text-brand">Enter a full UK postcode, for example M4 6DE.</p>}
          <div className={g2}>
            <Text {...p} section="safety" path="safety.ae" label="Nearest A&E (name and address)" max={200} />
            <Text {...p} section="safety" path="safety.pharmacy" label="Nearest pharmacy (name, address, hours)" max={200} />
          </div>
          <Text {...p} section="safety" path="safety.fireEscape" label="Fire escape plan (required)" hint="Starter text: change it to match your property, then confirm." id="wg-fireEscape" area />
          <Check d={d} set={set} path="safety.fireEscapeConfirmed" label="I've checked the fire escape plan is right for this property" id="wg-fireEscapeConfirmed" />
          <div className={g2}>
            <Text {...p} section="safety" path="safety.extinguisher" label="Fire extinguisher location" max={120} />
            <Text {...p} section="safety" path="safety.blanket" label="Fire blanket location" max={120} />
            <Text {...p} section="safety" path="safety.firstAid" label="First aid kit location" id="wg-firstAid" max={120} />
            <Text {...p} section="safety" path="safety.alarms" label="Smoke and CO alarm locations" max={160} />
          </div>
          <Text {...p} section="safety" path="safety.water" label="Water supplier (optional)" max={120} />
          <Check d={d} set={set} path="safety.lockedOut" label="Add “Locked out? Contact us through your booking messages”" />
          <p className="m-0 text-[13px] text-muted">The stopcock and fuse box come from the Heating section. “If you smell gas” steps are added automatically.</p>
        </div>
      );
    case "local":
      return <Places d={d} set={set} c={c} />;
    case "around":
      return (
        <div className="grid gap-4">
          <Text {...p} section="around" path="around.station" label="Nearest station" max={120} />
          <Text {...p} section="around" path="around.buses" label="Bus routes" max={200} />
          <Text {...p} section="around" path="around.taxis" label="Taxis" hint="In your own words." max={200} />
          <div className={g2}>
            <Text {...p} section="around" path="around.permits" label="Parking permits" max={200} />
            <Text {...p} section="around" path="around.ev" label="EV charging" max={200} />
          </div>
        </div>
      );
    case "checkout":
      return (
        <div className="grid gap-4">
          <div className={g2}>
            <Text {...p} section="checkout" path="checkout.checkoutTime" label="Check-out time" type="time" id="wg-checkoutTime" />
            <Text {...p} section="checkout" path="checkout.keyReturn" label="Key return" max={200} />
          </div>
          <Lines {...p} section="checkout" path="checkout.tasks" label="Check-out task" max={8} id="wg-tasks" addLabel="Add a task" ordered />
          {d.checkout.tasks.filter((x) => x.trim()).length > c.checks.maxTasks && (
            <p className="m-0 rounded-[10px] bg-amber-25 px-3 py-2 text-[13px]" data-word-warning="tooManyTasks">
              ⚠ {c.checks.messages.tooManyTasks}
            </p>
          )}
          <Text {...p} section="checkout" path="checkout.thanks" label="Thank-you line" max={200} />
          <Check d={d} set={set} path="checkout.review" label="Add a review line (the same for every guest)" />
          {d.checkout.review && <Text {...p} section="checkout" path="checkout.reviewText" label="Review line" id="wg-reviewText" max={200} />}
        </div>
      );
    case "contact":
      return (
        <div className="grid gap-4">
          <fieldset className="m-0 border-none p-0" id="wg-method" tabIndex={-1}>
            <legend className="mb-2 p-0 text-sm font-bold">How guests reach you (required)</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["platform", "Booking messages (Airbnb, Booking.com)"],
                  ["direct", "Phone or email (direct guests)"],
                ] as const
              ).map(([v, label]) => (
                <label key={v} className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line px-4 text-sm font-semibold has-checked:border-ink has-checked:bg-sand">
                  <input type="radio" name="wg-method" className="size-4 accent-ink" checked={d.contact.method === v} onChange={() => set("contact.method", v)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {d.contact.method === "direct" && (
            <div className={g2}>
              <Text {...p} section="contact" path="contact.phone" label="Phone" max={40} />
              <Text {...p} section="contact" path="contact.email" label="Email" type="email" max={120} />
            </div>
          )}
          <Text {...p} section="contact" path="contact.hours" label="Contact hours" hint="Only the hours you actually cover, for example 8am to 8pm." id="wg-hours" max={120} />
          <Text {...p} section="contact" path="contact.emergency" label="Your emergency instructions" area max={300} />
          <Check d={d} set={set} path="contact.managed" label="Managed by VA for BnB (adds our team's hours: 8am to 8pm UK time, Monday to Saturday)" />
        </div>
      );
    default: {
      const n = Number(id.replace("custom", "")) - 1;
      return (
        <div className="grid gap-4">
          <Text {...p} section={id} path={`custom.${n}.title`} label="Section title" max={60} />
          <Text {...p} section={id} path={`custom.${n}.text`} label="Text" area />
        </div>
      );
    }
  }
}

function Places({ d, set, c }: P) {
  const xs = d.local.places;
  const put = (next: Place[]) => set("local.places", next);
  const edit = (i: number, patch: Partial<Place>) => put(xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="grid gap-3" id="wg-places" tabIndex={-1}>
      {xs.map((x, i) => (
        <fieldset key={x.id} className="m-0 grid gap-2 rounded-[14px] border border-line p-3" data-place={i}>
          <legend className="px-1 text-sm font-bold">Place {i + 1}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <Field label="Name" id={`wg-place-${x.id}-name`}>
              <input id={`wg-place-${x.id}-name`} className="field min-h-12" maxLength={80} value={x.name} onChange={(e) => edit(i, { name: e.target.value })} />
            </Field>
            <Field label="Category" id={`wg-place-${x.id}-cat`}>
              <select id={`wg-place-${x.id}-cat`} className="field min-h-12" value={x.category} onChange={(e) => edit(i, { category: e.target.value })}>
                {c.placeCategories.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Minutes" id={`wg-place-${x.id}-min`}>
              <input id={`wg-place-${x.id}-min`} inputMode="numeric" className="field min-h-12" value={x.minutes ?? ""} onChange={(e) => edit(i, { minutes: e.target.value.trim() === "" ? null : Math.max(0, Math.min(240, Math.round(Number(e.target.value) || 0))) })} />
            </Field>
            <Field label="By" id={`wg-place-${x.id}-mode`}>
              <select id={`wg-place-${x.id}-mode`} className="field min-h-12" value={x.mode} onChange={(e) => edit(i, { mode: e.target.value })}>
                {c.modes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Note (optional)" id={`wg-place-${x.id}-note`}>
            <input id={`wg-place-${x.id}-note`} className="field min-h-12" maxLength={140} value={x.note} onChange={(e) => edit(i, { note: e.target.value })} />
          </Field>
          <div className="flex flex-wrap gap-x-4">
            {(x.category === "supermarket" || x.category === "transport") && (
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-5 accent-ink"
                  checked={!!x.featured}
                  onChange={(e) => {
                    const kind = x.category === "supermarket" ? "supermarket" : "station";
                    put(xs.map((y, j) => (j === i ? { ...y, featured: e.target.checked ? kind : undefined } : y.featured === kind && e.target.checked ? { ...y, featured: undefined } : y)));
                  }}
                />
                Show on Quick facts as the nearest {x.category === "supermarket" ? "supermarket" : "station"}
              </label>
            )}
            <button type="button" className="min-h-11 text-sm font-bold underline" onClick={() => put(xs.filter((_, j) => j !== i))}>
              Remove
            </button>
          </div>
        </fieldset>
      ))}
      {xs.length < c.limits.places ? (
        <button type="button" className="btn btn-outline min-h-11 justify-self-start px-4" onClick={() => put([...xs, { id: newGuideId(), name: "", category: xs.length === 0 ? "supermarket" : "food", minutes: null, mode: "walk", note: "" }])} data-add-place>
          + Add a place
        </button>
      ) : (
        <p className="m-0 text-[12px] text-muted">Up to {c.limits.places} places.</p>
      )}
      <p className="m-0 text-[13px] text-muted">Sorted by category, then nearest first.</p>
    </div>
  );
}
