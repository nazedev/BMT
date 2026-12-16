export function ErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 shadow-sm"
    >
      <p className="font-bold text-red-950">Terjadi Kendala Memuat Data</p>
      <p className="mt-1 text-red-800">{message}</p>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm font-medium text-slate-600">
      {message}
    </div>
  );
}
