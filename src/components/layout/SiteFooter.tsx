import { brand } from "@/config/brand";
import { footerColumns } from "@/config/navigation";
import { Logo } from "@/components/ui/Logo";
import { SmartLink } from "@/components/ui/SmartLink";

export function SiteFooter() {
  const { legal } = brand;
  return (
    <footer className="bg-navy-deep text-grey-400">
      <div className="wrap pt-16 pb-10 md:pt-20">
        <div className="mb-12 flex flex-wrap justify-between gap-10">
          <div className="max-w-[320px]">
            <div className="mb-3.5">
              <Logo onDark />
            </div>
            <p className="m-0 text-sm leading-[1.65]">
              {brand.shortDescription} {brand.hours.label}.
            </p>
            <ul className="m-0 mt-5 grid list-none gap-2 p-0 text-sm" data-footer-contact>
              {brand.contact.email && (
                <li>
                  <a href={`mailto:${brand.contact.email}`} className="text-white no-underline hover:underline hover:underline-offset-4">
                    {brand.contact.email}
                  </a>
                </li>
              )}
              {brand.contact.phone && (
                <li>
                  <a href={brand.contact.phoneHref} className="text-white no-underline hover:underline hover:underline-offset-4">
                    {brand.contact.phone}
                  </a>{" "}
                  (UK)
                </li>
              )}
              {brand.contact.whatsapp && (
                <li>
                  <a href={brand.contact.whatsapp} target="_blank" rel="noopener noreferrer" className="text-white no-underline hover:underline hover:underline-offset-4">
                    WhatsApp {brand.contact.whatsappDisplay}
                  </a>
                </li>
              )}
            </ul>
            {Object.values(brand.social).some(Boolean) && (
              <p className="m-0 mt-5 flex flex-wrap gap-4 text-sm" data-footer-social>
                {(Object.entries(brand.social) as [string, string][])
                  .filter(([, href]) => href)
                  .map(([k, href]) => (
                    <a key={k} href={href} target="_blank" rel="noopener noreferrer" className="text-grey-400 capitalize no-underline hover:text-white">
                      {k === "linkedin" ? "LinkedIn" : k === "tiktok" ? "TikTok" : k}
                    </a>
                  ))}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-x-14 gap-y-10 text-sm">
            {footerColumns.map((col) => (
              <div key={col.heading} className="flex flex-col gap-3">
                <span className="mb-1 font-semibold tracking-[-0.01em] text-white">{col.heading}</span>
                {col.links.map((l) => (
                  <SmartLink key={l.label} href={l.href} className="text-grey-400 no-underline transition-colors hover:text-white">
                    {l.label}
                  </SmartLink>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p className="m-0 border-t border-white/10 pt-6 text-[13px] leading-[1.6] text-grey-400">
          © {legal.copyrightYear} {brand.name}. {legal.registeredIn}. {legal.disclaimer}{" "}
          {legal.privacyUrl ? (
            <SmartLink href={legal.privacyUrl} className="text-grey-400 hover:text-white">
              Privacy notice
            </SmartLink>
          ) : (
            "Privacy notice"
          )}{" "}
          ·{" "}
          {legal.termsUrl ? (
            <SmartLink href={legal.termsUrl} className="text-grey-400 hover:text-white">
              Terms
            </SmartLink>
          ) : (
            "Terms"
          )}
        </p>
      </div>
    </footer>
  );
}
