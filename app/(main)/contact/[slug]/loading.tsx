export default function ContactDetailLoading() {
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-5xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6"
      aria-busy="true"
      aria-label="যোগাযোগের তথ্য লোড হচ্ছে"
    >
      <div className="h-4 w-48 animate-pulse rounded bg-zinc-400/15" />
      <div className="h-9 w-72 animate-pulse rounded bg-zinc-400/15" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 animate-pulse rounded-2xl bg-zinc-400/10" />
        <div className="h-32 animate-pulse rounded-2xl bg-zinc-400/10" />
        <div className="h-32 animate-pulse rounded-2xl bg-zinc-400/10" />
      </div>
    </div>
  );
}
