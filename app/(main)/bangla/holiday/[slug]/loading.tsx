export default function HolidayDetailLoading() {
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-3xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6"
      aria-busy="true"
      aria-label="ছুটির তথ্য লোড হচ্ছে"
    >
      <div className="h-4 w-56 animate-pulse rounded bg-zinc-400/15" />
      <div className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div className="h-5 w-24 animate-pulse rounded-full bg-zinc-400/15" />
        <div className="h-8 w-3/4 animate-pulse rounded bg-zinc-400/15 sm:h-10" />
        <div className="h-4 w-48 animate-pulse rounded bg-zinc-400/15" />
      </div>
      <div className="space-y-2.5">
        <div className="h-4 w-full animate-pulse rounded bg-zinc-400/15" />
        <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-400/15" />
        <div className="h-4 w-10/12 animate-pulse rounded bg-zinc-400/15" />
      </div>
    </div>
  );
}
