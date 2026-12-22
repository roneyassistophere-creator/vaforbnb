import { cn } from "@/lib/cn";
import { statusLabel, type ScheduleRow, type Status } from "@/lib/tools/certificates";
import { pillTones, type PillTone } from "../StatusPill";

export const statusTone: Record<Status, PillTone> = { overdue: "over", soon: "notYet", ok: "pass", missing: "neutral" };
export const statusIcon: Record<Status, string> = { overdue: "!", soon: "!", ok: "✓", missing: "…" };
/** Marker colours on the timeline (AA on white). */
export const statusColour: Record<Status, string> = { overdue: "#14212B", soon: "#14212B", ok: "#14212B", missing: "#6E6E73" };

/** Small status pill: always a word, never colour alone. */
export function RowStatus({ row, className }: { row: ScheduleRow; className?: string }) {
  const t = pillTones[row.error ? "over" : statusTone[row.status]];
  return (
    <span
      className={cn("inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold whitespace-nowrap", className)}
      style={{ background: t.bg, color: t.fg }}
    >
      <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full text-[10px]" style={{ background: t.iconBg, color: t.iconFg }}>
        {row.error ? "!" : statusIcon[row.status]}
      </span>
      {statusLabel(row)}
    </span>
  );
}
