import Link from "next/link";
import { brand } from "@/config/brand";
import { routes } from "@/config/navigation";
import { SmartLink } from "@/components/ui/SmartLink";

export const updatesConsent = `Email me when ${brand.name} free resources are updated or UK short-let rules change. Unsubscribe any time.`;

/** The navy "next step" panel at the bottom of every Free resources page. */
export function NextStepBand() {
  return (
    <section className="bg-white py-20 md:py-28" data-next-step>
      <div className="wrap">
        <div className="ui-dark rounded-[36px] px-8 py-14 text-center md:px-16 md:py-20">
          <h2 className="ui-h2 mx-auto max-w-[800px] text-white">
            Want all of this <span className="ui-accent">done for you?</span>
          </h2>
          <p className="ui-lead mx-auto mt-5 max-w-[640px] !text-grey-400">
            Our UK team runs guest messages, cleaning coordination, pricing and compliance reminders for hosts, {brand.hours.sentenceShort}.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href={routes.services} className="ui-btn ui-btn-pink">
              See our services
            </Link>
            <SmartLink href={brand.links.bookCall} className="ui-btn ui-btn-ghost-light">
              Book a 20-minute call
            </SmartLink>
          </div>
        </div>
      </div>
    </section>
  );
}
