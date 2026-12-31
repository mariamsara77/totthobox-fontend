export default function AllCountryLoading() {
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-6xl space-y-8 overflow-x-clip px-4 py-8 sm:px-6"
      aria-busy="true"
      aria-label="বিশ্বের সকল দেশের তালিকা লোড হচ্ছে"
    >
      <div className="h-4 w-56 animate-pulse rounded bg-zinc-400/15" />

      <div className="space-y-3 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-6 dark:border-zinc-800/80">
        <div className="h-5 w-40 animate-pulse rounded-full bg-zinc-400/15" />
        <div className="h-9 w-80 max-w-full animate-pulse rounded bg-zinc-400/15" />
        <div className="h-4 w-full max-w-3xl animate-pulse rounded bg-zinc-400/15" />
        <div className="h-4 w-5/6 max-w-2xl animate-pulse rounded bg-zinc-400/15" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-400/5 p-4 dark:border-zinc-800/80"
          >
            <div className="h-4 w-20 animate-pulse rounded-full bg-zinc-400/15" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-400/15" />
            <div className="h-3 w-full animate-pulse rounded bg-zinc-400/15" />
          </div>
        ))}
      </div>
    </div>
  );
}
