export function AdminPageFallback() {
  return (
    <div
      className="flex min-h-full flex-1 items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black"
      aria-live="polite"
      aria-busy="true"
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Loading…</p>
    </div>
  );
}
