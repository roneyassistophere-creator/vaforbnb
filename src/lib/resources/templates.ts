/** Template resources: shared text helpers for the page, the files and the tests. */
import type { TemplateMessage } from "./types";

/** Parts of a text: plain runs and placeholders (outermost curly brackets, nested ones stay inside). */
export function splitPlaceholders(text: string): { text: string; placeholder: boolean }[] {
  const out: { text: string; placeholder: boolean }[] = [];
  let depth = 0;
  let start = 0;
  let plainStart = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      if (depth === 0) {
        if (i > plainStart) out.push({ text: text.slice(plainStart, i), placeholder: false });
        start = i;
      }
      depth++;
    } else if (text[i] === "}" && depth > 0) {
      depth--;
      if (depth === 0) {
        out.push({ text: text.slice(start, i + 1), placeholder: true });
        plainStart = i + 1;
      }
    }
  }
  if (plainStart < text.length) out.push({ text: text.slice(plainStart), placeholder: false });
  return out;
}

/** Replace "{Field}" with the visitor's value, for each field they've filled in (empty values leave the placeholder). */
export function fillIn(text: string, values: Record<string, string>): string {
  let out = text;
  for (const [field, value] of Object.entries(values)) {
    if (!value.trim()) continue;
    out = out.split(`{${field}}`).join(value.trim());
    // A heading in capitals, e.g. "WELCOME TO {PROPERTY NAME}".
    out = out.split(`{${field.toUpperCase()}}`).join(value.trim().toUpperCase());
  }
  return out;
}

/** A dated banner shows until the end of its `until` day. */
export const bannerVisible = (b: { until: string } | null | undefined, today: string) => !!b && today <= b.until;

export const COPY_ALL_DIVIDER = "----------------------------------------";

/** "Copy all": every message in order, each with its title and "When to send" line, separated by a line of dashes. */
export function copyAllText(messages: TemplateMessage[], values: Record<string, string> = {}): string {
  return messages
    .map((m) => {
      if (m.kind === "section") return `${m.number}. ${m.title.toUpperCase()}\n${fillIn(m.text, values)}`;
      const head = m.kind === "message" ? `Message ${m.number} of 10: ${m.title}` : m.kind === "reply" ? `Reply ${m.number}: ${m.title}` : m.title;
      return `${head}\n${m.kind === "message" ? "When to send" : m.kind === "reply" ? "Use when" : "Use it for"}: ${m.when}\n\n${fillIn(m.text, values)}`;
    })
    .join(`\n\n${COPY_ALL_DIVIDER}\n\n`);
}
