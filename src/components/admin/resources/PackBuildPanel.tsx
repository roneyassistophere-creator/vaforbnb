"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { rebuildPackAction } from "@/app/admin/resourceActions";
import { fileSize } from "@/lib/resources/logic";
import type { Pack } from "@/lib/resources/types";

export type MemberRow = { slug: string; title: string; status: "published" | "draft" | "archived" | "missing"; version: string | null };

/** On each pack: its members (status and current version), the zip's last build and size, and "Rebuild now". */
export function PackBuildPanel({ pack, members, canRebuild }: { pack: Pack; members: MemberRow[]; canRebuild: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const b = pack.content.build;
  return (
    <section className="grid gap-3 rounded-[18px] border border-line bg-white p-5" data-pack-build={pack.slug}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-[18px] font-extrabold">
          {pack.title} <span className="text-[13px] font-bold text-muted">({pack.status})</span>
        </h2>
        {canRebuild && (
          <button type="button" className="btn btn-outline min-h-11" disabled={pending} onClick={() => start(async () => { const r = await rebuildPackAction(pack.id); setMsg(r.message); if (r.ok) router.refresh(); })} data-rebuild>
            Rebuild now
          </button>
        )}
      </div>
      <p className="m-0 text-sm" data-build-info>
        {b ? `Download all: v${b.version} · ${b.zipName} · ${fileSize(b.zipSize)} · ${b.files.length} files + plan · last built ${new Date(b.builtAt).toLocaleString("en-GB", { timeZone: "Europe/London" })}` : "Not built yet."}
      </p>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-fog">
            <th className="px-3 py-2">#</th>
            <th className="px-3 py-2">Member</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Current version</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m, i) => (
            <tr key={m.slug} className="border-t border-line" data-member={m.slug} data-member-status={m.status}>
              <td className="px-3 py-2">{i + 1}</td>
              <td className="px-3 py-2 font-bold">{m.title}</td>
              <td className="px-3 py-2">{m.status === "published" ? "Published" : m.status === "draft" ? "Draft (coming soon)" : m.status === "archived" ? "Archived (left out)" : "Not created yet"}</td>
              <td className="px-3 py-2">{m.version ? `v${m.version}` : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {msg && (
        <p className="m-0 text-sm" role="status">
          {msg}
        </p>
      )}
    </section>
  );
}
