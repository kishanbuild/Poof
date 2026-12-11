import { cn } from "../utils/cn";

export function PoofMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-9 w-9", className)} aria-hidden="true">
      <path d="M24 1.5 29 12l10-5-1.8 11.3L48 22l-9 7.2 6.8 9-11.6-1.1L32 48l-8-8-8 8-2.2-10.9-11.6 1.1L9 29.2 0 22l10.8-3.7L9 7l10 5Z" fill="currentColor" />
      <path d="M15 28V15h10.2c5.4 0 8.3 2.4 8.3 6.6s-3 6.7-8.4 6.7H15Zm7-5.8h2.5c1.5 0 2.2-.4 2.2-1.3 0-.8-.7-1.2-2.2-1.2H22v2.5Z" fill="#17131f" />
    </svg>
  );
}

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", light ? "text-[#dfff57]" : "text-[#7b4dff]")}>
      <PoofMark className="h-8 w-8 shrink-0" />
      {!compact && (
        <span className={cn("font-display text-[1.65rem] font-extrabold leading-none tracking-[-0.05em]", light ? "text-white" : "text-[#17131f]")}>
          Poof<span className="text-[#ff6dad]">!</span>
        </span>
      )}
    </span>
  );
}

export function ScribbleArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 72" fill="none" className={className} aria-hidden="true">
      <path d="M5 11c33-8 62 5 65 23 3 16-18 24-28 13-9-10 4-23 26-20 19 3 30 15 37 27" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="m92 49 15 7-4-16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
