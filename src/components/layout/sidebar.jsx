import { BarChart3, BadgeCheck, BriefcaseBusiness, ShieldAlert, Table2 } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", icon: BarChart3, active: true },
  { label: "Rep Analysis", icon: Table2 },
  { label: "Certification", icon: BadgeCheck },
  { label: "Risk Watch", icon: ShieldAlert },
  { label: "Payouts", icon: BriefcaseBusiness }
];

export function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white/80 px-5 py-6 backdrop-blur xl:flex xl:flex-col xl:gap-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-600">
              FAME Tracker
            </p>
            <h1 className="text-lg font-semibold text-slate-950">Manager Dashboard</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-500">
          Executive visibility into certification health, payout exposure, and near-term rep actions.
        </p>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium transition",
                item.active
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              )}
              type="button"
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
          Market Mode
        </p>
        <h2 className="mt-2 text-sm font-semibold text-slate-900">Out-of-Footprint Logic</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Internet Air thresholds and converged bonus eligibility are driving the current view.
        </p>
      </div>
    </aside>
  );
}
