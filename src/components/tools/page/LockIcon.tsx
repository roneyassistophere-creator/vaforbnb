/** Small monochrome padlock, used next to "stays on your device" notes. */
export function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={`inline-block shrink-0 align-[-2px] ${className}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
