import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Centred section heading used across the redesigned pages: eyebrow, h2 and an optional lead. */
export function SectionHead({
  eyebrow,
  children,
  lead,
  className,
}: {
  eyebrow: string;
  children: ReactNode;
  lead?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto mb-14 max-w-[820px] text-center md:mb-16", className)}>
      <p className="ui-eyebrow">{eyebrow}</p>
      <h2 className="ui-h2">{children}</h2>
      {lead && <p className="ui-lead mx-auto mt-5 max-w-[640px]">{lead}</p>}
    </div>
  );
}
