interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "blue" | "green" | "orange" | "red";
}

const accents = {
  blue: "border-l-[#1976d2] bg-white",
  green: "border-l-emerald-500 bg-white",
  orange: "border-l-amber-500 bg-white",
  red: "border-l-rose-500 bg-white",
};

export default function StatCard({
  label,
  value,
  hint,
  accent = "blue",
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 p-5 shadow-sm ${accents[accent]}`}
    >
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-800">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
