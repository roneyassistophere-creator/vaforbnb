import Link from "next/link";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin/resources", label: "Resources" },
  { href: "/admin/resources/packs", label: "Packs" },
  { href: "/admin/resources/requests", label: "Requests inbox" },
  { href: "/admin/resources/settings", label: "Settings", admin: true },
];

export function ResourcesTabs({ current, role }: { current: string; role: "admin" | "editor" }) {
  return (
    <nav aria-label="Free resources admin" className="flex flex-wrap gap-2">
      {TABS.filter((t) => !t.admin || role === "admin").map((t) => (
        <Link key={t.href} href={t.href} aria-current={current === t.href ? "page" : undefined} className={cn("flex min-h-11 items-center rounded-[10px] border border-line px-3 text-sm font-bold no-underline", current === t.href ? "bg-ink text-white" : "bg-white text-ink")}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
