export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-1/3 rounded bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-36 rounded-2xl bg-slate-200" />
          <div className="h-36 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
