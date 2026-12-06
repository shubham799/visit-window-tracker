/** Grey placeholder shown while content loads. Size it with `className`. */
export function Skeleton({ className = '' }: { className?: string }) {
  return (
    // Decorative only, so hidden from screen readers; the page announces
    // loading separately. motion-safe: no pulsing for users who ask for
    // reduced motion.
    <div
      aria-hidden="true"
      className={`rounded bg-slate-200 motion-safe:animate-pulse ${className}`}
    />
  )
}
