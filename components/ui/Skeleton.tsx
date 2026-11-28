/** Loading placeholder. Size it like the final content to avoid layout shift. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-sm bg-border motion-reduce:animate-none ${className}`}
    />
  );
}
