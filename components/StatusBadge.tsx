export default function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Draft: "border-slate-300 bg-slate-100 text-slate-700",
    Completed: "border-emerald-300 bg-emerald-100 text-emerald-800",
    "Needs Review": "border-amber-300 bg-amber-100 text-amber-800",
    Processed: "border-blue-300 bg-blue-100 text-blue-800",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-sm font-medium ${
        styles[status] || styles.Draft
      }`}
    >
      {status}
    </span>
  );
}