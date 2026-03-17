import { RefreshCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Header({ searchValue, onSearchChange, onRefresh, isRefreshing }) {
  return (
    <header className="flex flex-col gap-5 border-b border-slate-200 bg-white/80 px-4 py-5 backdrop-blur md:px-8 xl:flex-row xl:items-end xl:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-600">
          Leadership View
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 md:text-3xl">
          Incentive Performance Dashboard
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Quickly identify certification gaps, payout exposure, and the fastest path to qualification.
        </p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
        <div className="relative w-full md:min-w-80 md:max-w-[28rem]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-11 pl-10"
            placeholder="Search reps, ATTUID, or status..."
          />
        </div>
        <Button variant="secondary" onClick={onRefresh} disabled={isRefreshing} className="h-11">
          <RefreshCcw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh Data
        </Button>
      </div>
    </header>
  );
}
