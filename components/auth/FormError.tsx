/** Form-level error from the server (wrong credentials, rate limit…). Announced by screen readers. */
export function FormError({ message }: { message?: string }) {
  return (
    <div role="alert" aria-live="assertive">
      {message && (
        <p className="rounded-md border border-error/30 bg-error-bg px-3.5 py-2.5 text-sm text-error">{message}</p>
      )}
    </div>
  );
}
