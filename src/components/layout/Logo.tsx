import Link from "next/link";
import { site } from "@/lib/site";

/**
 * The brand mark: a rounded arch overlapped by a circle, with the overlap cut
 * out. Path data is shared with docs/brand/logo-mark.svg and src/app/icon.svg.
 *
 * `tone="color"` is for light backgrounds, `tone="reverse"` for dark ones.
 */
const MARK_TONES = {
  color: { arch: "#2D493C", circle: "#B85D3C" },
  reverse: { arch: "#F7F1E8", circle: "#D88750" },
} as const;

export type LogoTone = keyof typeof MARK_TONES;

export function LogoMark({ className, tone = "color" }: { className?: string; tone?: LogoTone }) {
  const { arch, circle } = MARK_TONES[tone];
  return (
    <svg className={className} width="31" height="32" viewBox="280 265 693 723" aria-hidden="true" focusable="false">
      <path
        fill={arch}
        d="M294 988A14 14 0 0 1 280 974V722A280 280 0 0 1 512.88 445.99A233 233 0 0 0 839.68 708.6A280 280 0 0 1 840 722V974A14 14 0 0 1 826 988H692A14 14 0 0 1 678 974V815A118 118 0 0 0 442 815V974A14 14 0 0 1 428 988Z"
      />
      <path fill={circle} d="M512.88 445.99A233 233 0 1 1 839.68 708.6A280 280 0 0 0 512.88 445.99Z" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label={`${site.name} home`}>
      <LogoMark />
      <span className="font-heading text-[1.25rem] font-extrabold tracking-tight">{site.name}</span>
    </Link>
  );
}
