export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-1/3 rounded bg-slate-200" />
        <div className="h-44 w-full rounded-2xl bg-slate-200" />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="h-40 rounded-xl bg-slate-200" />
          <div className="h-40 rounded-xl bg-slate-200" />
          <div className="h-40 rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
