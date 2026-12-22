import { cn } from "@/lib/cn";

/** Navy circular tick used in lists (brand colours only). */
export function Tick({ size = 18, className }: { size?: number; className?: string }) {
  const icon = size >= 20 ? 12 : 10;
  return (
    <span
      className={cn("inline-flex flex-none items-center justify-center rounded-full bg-navy", className)}
      style={{ width: size, height: size }}
    >
      <svg width={icon} height={icon} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={size >= 20 ? 3 : 3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/** Grey circular cross used in "never" / "not a fit" lists. */
export function Cross({ size = 18, className }: { size?: number; className?: string }) {
  const icon = size >= 20 ? 10 : 9;
  return (
    <span
      className={cn("inline-flex flex-none items-center justify-center rounded-full bg-grey-100", className)}
      style={{ width: size, height: size }}
    >
      <svg width={icon} height={icon} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 6l12 12 M18 6L6 18"
          fill="none"
          stroke="#6E6E73"
          strokeWidth={size >= 20 ? 3.4 : 3.6}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Grey circular dash used for "paid separately" lists. */
export function Dash({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex flex-none items-center justify-center rounded-full bg-grey-100", className)}
      style={{ width: size, height: size }}
    >
      <svg width={10} height={10} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 12h12" fill="none" stroke="#6E6E73" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** Plain stroke tick without a circle. */
export function CheckStroke({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#14212B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
