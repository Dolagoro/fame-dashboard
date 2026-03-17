import { cn } from "@/lib/utils";

export function MetricProgressBar({ label, value, target, suffix = "", tone = "indigo" }) {
  const percentage =
    value === null || target === null || target === 0 ? 0 : Math.min((value / target) * 100, 100);

  const toneClass = {
    indigo: "bg-indigo-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500"
  }[tone];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-500">
          {value ?? "N/A"}
          {suffix} / {target ?? "N/A"}
          {suffix}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full", toneClass)} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
