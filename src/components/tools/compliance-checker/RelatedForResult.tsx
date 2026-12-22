"use client";

import Link from "next/link";
import { isLive, toolById } from "@/content/tools/catalog";
import { relatedByNation } from "@/content/tools/complianceChecker";
import { useComplianceResult } from "./ResultContext";

/** Extra related-tool cards for the result's nation (e.g. the London 90-night counter for London), once live. */
export function RelatedForResult() {
  const { shown } = useComplianceResult();
  const nation = shown?.answers.nation;
  const tools = (nation ? (relatedByNation[nation] ?? []) : []).map(toolById).filter((t) => isLive(t));
  return tools.map((t) => (
    <Link
      key={t!.id}
      href={t!.href!}
      className="flex min-h-[150px] flex-col gap-2 rounded-[24px] bg-white p-6 text-[#14212B] no-underline shadow-[0_10px_40px_rgba(20,33,43,0.10)] hover:text-[#14212B]"
    >
      <span className="self-start rounded-full bg-[#FDECEC] px-3 py-1 text-[13px] font-semibold text-[#14212B]">For your result</span>
      <span className="text-[17px] font-bold">{t!.name}</span>
      <span className="text-sm text-[#6E6E73]">{t!.q}</span>
    </Link>
  ));
}
