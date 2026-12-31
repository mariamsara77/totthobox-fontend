export default function ContactLoading() {
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-2xl space-y-6 overflow-x-clip px-4 py-8"
      aria-busy="true"
      aria-label="যোগাযোগ পৃষ্ঠা লোড হচ্ছে"
    >
      <div className="h-4 w-36 animate-pulse rounded bg-zinc-400/15" />
      <div className="space-y-2 text-center">
        <div className="mx-auto h-9 w-48 animate-pulse rounded bg-zinc-400/15" />
        <div className="mx-auto h-4 w-80 max-w-full animate-pulse rounded bg-zinc-400/15" />
      </div>
      <div className="h-96 animate-pulse rounded-2xl border border-zinc-200/80 bg-zinc-400/5 dark:border-zinc-800/80" />
    </div>
  );
}
