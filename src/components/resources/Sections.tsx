import Link from "next/link";
import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { SmartLink } from "@/components/ui/SmartLink";

export const updatesConsent = `Email me when ${brand.name} free resources are updated or UK short-let rules change. Unsubscribe any time.`;

/** The coral "next step" band at the bottom of every Free resources page. */
export function NextStepBand() {
  return (
    <section className="bg-coral" data-next-step>
      <div className="wrap grid grid-cols-1 items-center gap-8 py-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <h2 className="h2 mb-2">Want all of this done for you?</h2>
          <p className="m-0 text-base leading-[1.6] text-ink">Our UK team runs guest messages, cleaning coordination, pricing and compliance reminders for hosts, {brand.hours.sentenceShort}.</p>
        </div>
        <div className="flex flex-wrap gap-2.5 md:justify-end">
          <Link href={routes.services} className="btn btn-ink">
            See our services
          </Link>
          <SmartLink href={brand.links.bookCall} className="btn btn-white">
            Book a 20-minute call
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
