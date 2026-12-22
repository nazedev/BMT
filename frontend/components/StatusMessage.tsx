import { AlertTriangle, Inbox } from "lucide-react";

export function ErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 shadow-sm"
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
      <div>
        <p className="font-bold text-red-950">Terjadi Kendala Memuat Data</p>
        <p className="mt-1 text-red-800">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm font-medium text-slate-600">
      <Inbox className="h-7 w-7 text-slate-400" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
