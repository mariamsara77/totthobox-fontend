export default function CommunityDetailLoading() {
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-3xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6"
      aria-busy="true"
      aria-label="কমিউনিটি পোস্ট লোড হচ্ছে"
    >
      <div className="h-4 w-52 animate-pulse rounded bg-zinc-400/15" />
      <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div className="h-8 w-4/5 animate-pulse rounded bg-zinc-400/15" />
        <div className="flex items-center gap-3">
          <div className="size-9 animate-pulse rounded-full bg-zinc-400/15" />
          <div className="h-4 w-40 animate-pulse rounded bg-zinc-400/15" />
        </div>
        <div className="space-y-2.5 pt-2">
          <div className="h-4 w-full animate-pulse rounded bg-zinc-400/15" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-zinc-400/15" />
          <div className="h-4 w-9/12 animate-pulse rounded bg-zinc-400/15" />
        </div>
      </div>
    </div>
  );
}
