import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Result tones in the brand colours: navy for good news, pink for anything that needs action, greys for neutral. */
export const pillTones = {
  pass: { bg: "#14212B", fg: "#FFFFFF", iconBg: "#F0595A", iconFg: "#14212B", icon: "✓" },
  notYet: { bg: "#FDECEC", fg: "#14212B", iconBg: "#F0595A", iconFg: "#FFFFFF", icon: "!" },
  over: { bg: "#F0595A", fg: "#14212B", iconBg: "#14212B", iconFg: "#FFFFFF", icon: "!" },
  neutral: { bg: "#F5F5F7", fg: "#6E6E73", iconBg: "#A1A1A6", iconFg: "#FFFFFF", icon: "…" },
  info: { bg: "#ECECEF", fg: "#14212B", iconBg: "#14212B", iconFg: "#FFFFFF", icon: "i" },
} as const;

export type PillTone = keyof typeof pillTones;

/** Big result status, e.g. "Meets the tests" / "Not yet". */
export function StatusPill({ tone, children, className }: { tone: PillTone; children: ReactNode; className?: string }) {
  const t = pillTones[tone];
  return (
    <p className={cn("m-0 inline-flex min-h-12 items-center gap-2.5 rounded-full px-5 text-lg font-bold tracking-[-0.01em]", className)} style={{ background: t.bg, color: t.fg }}>
      <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full text-sm font-bold" style={{ background: t.iconBg, color: t.iconFg }}>
        {t.icon}
      </span>
      {children}
    </p>
  );
}
