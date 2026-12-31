export default function UserProfileLoading() {
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-5xl space-y-6 overflow-x-clip px-3 py-6 sm:px-4 sm:py-8"
      aria-busy="true"
      aria-label="প্রোফাইল তথ্য লোড হচ্ছে"
    >
      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-400/5 p-5 dark:border-zinc-800/80 sm:p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="size-24 shrink-0 animate-pulse rounded-full bg-zinc-400/15 sm:size-32" />
          <div className="flex-1 space-y-3">
            <div className="mx-auto h-7 w-48 animate-pulse rounded bg-zinc-400/15 sm:mx-0" />
            <div className="mx-auto h-4 w-64 animate-pulse rounded bg-zinc-400/15 sm:mx-0" />
            <div className="mx-auto h-10 w-36 animate-pulse rounded-xl bg-zinc-400/15 sm:mx-0" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-2xl bg-zinc-400/10" />
        <div className="h-28 animate-pulse rounded-2xl bg-zinc-400/10" />
      </div>
    </div>
  );
}
