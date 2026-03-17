import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  DollarSign,
  Gauge,
  Target,
  Users
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/app-shell";
import { EmptyBlock, EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { formatCurrency, formatNumber, titleCase } from "@/lib/utils";
import { KpiCard } from "@/features/dashboard/components/kpi-card";
import { SummaryChartCard } from "@/features/dashboard/components/summary-chart-card";
import { ActionInsightCard } from "@/features/dashboard/components/action-insight-card";
import { StatusBadge } from "@/features/dashboard/components/status-badge";
import { FilterBar } from "@/features/reps/components/filter-bar";
import { RepTable } from "@/features/reps/components/rep-table";
import { RepDetailDrawer } from "@/features/reps/components/rep-detail-drawer";

const PIE_COLORS = ["#4f46e5", "#e2e8f0"];

function SectionIntro({ eyebrow, title, description }) {
  return (
    <div className="space-y-2">
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-600">{eyebrow}</p>
      ) : null}
      <div className="space-y-1">
        <h3 className="text-xl font-semibold tracking-tight text-slate-950">{title}</h3>
        <p className="max-w-3xl text-sm leading-6 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-36" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-80" />
        ))}
      </div>
      <Skeleton className="h-[580px]" />
    </div>
  );
}

function buildFilteredReps(reps, searchValue, filters) {
  return reps.filter((rep) => {
    const searchHaystack = [
      rep.name,
      rep.attuid,
      rep.certificationStatus,
      rep.overallStatus.label
    ]
      .join(" ")
      .toLowerCase();

    if (searchValue && !searchHaystack.includes(searchValue.toLowerCase())) {
      return false;
    }

    if (filters.certification === "certified" && !rep.certified) {
      return false;
    }

    if (filters.certification === "notCertified" && rep.certified) {
      return false;
    }

    if (filters.qualification === "qualified" && rep.overallStatus.label !== "Fully Qualified") {
      return false;
    }

    if (filters.qualification === "atRisk" && rep.payouts.totalAtRisk <= 0) {
      return false;
    }

    if (filters.metric === "parActualPercent" && !rep.missingMetrics.includes("parActualPercent")) {
      return false;
    }

    if (filters.metric === "nextUpActualPercent" && !rep.missingMetrics.includes("nextUpActualPercent")) {
      return false;
    }

    if (filters.metric === "directvPostedSales" && !rep.missingMetrics.includes("directvPostedSales")) {
      return false;
    }

    if (filters.metric === "convergedBonus" && rep.qualificationFlags.convergedBonusQualified) {
      return false;
    }

    if (filters.highRiskOnly && rep.payouts.totalAtRisk <= 0) {
      return false;
    }

    return true;
  });
}

export default function DashboardPage() {
  const { data, isLoading, isFetching, error, refetchAll } = useDashboardData();
  const [searchValue, setSearchValue] = useState("");
  const [selectedRep, setSelectedRep] = useState(null);
  const [sorting, setSorting] = useState([{ id: "risk", desc: true }]);
  const [filters, setFilters] = useState({
    certification: "all",
    qualification: "all",
    metric: "all",
    highRiskOnly: false
  });

  const filteredReps = useMemo(() => {
    if (!data) {
      return [];
    }

    return buildFilteredReps(data.reps, searchValue, filters);
  }, [data, filters, searchValue]);

  const summaryChartData = data
    ? [
        { name: "Earned", value: data.summary.totalEarnedPayout },
        { name: "At Risk", value: data.summary.totalPayoutAtRisk }
      ]
    : [];

  const certificationChartData = data
    ? [
        { name: "Certified", value: data.summary.certifiedReps },
        { name: "Not Certified", value: data.summary.nonCertifiedReps }
      ]
    : [];

  const missingMetricChartData = data
    ? Object.entries(data.summary.missingMetricCounts).map(([key, value]) => ({
        name: titleCase(key),
        value
      }))
    : [];

  const handleRefresh = async () => {
    try {
      await refetchAll();
      toast.success("Dashboard refreshed from the latest workbook data.");
    } catch (refreshError) {
      toast.error(refreshError.message || "Failed to refresh dashboard data.");
    }
  };

  if (error) {
    return (
      <AppShell
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onRefresh={handleRefresh}
        isRefreshing={isFetching}
      >
        <EmptyState
          title="Dashboard data is unavailable"
          description={error.message || "The backend did not return usable data. Check the workbook files in the uploads folder and try again."}
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      searchValue={searchValue}
      onSearchChange={setSearchValue}
      onRefresh={handleRefresh}
      isRefreshing={isFetching}
    >
      {isLoading || !data ? (
        <DashboardLoading />
      ) : (
        <div className="space-y-6">
          <SectionIntro
            eyebrow="Operations Summary"
            title="Executive snapshot"
            description="A fast read on payout exposure, certification coverage, and the current size of the tracked rep population."
          />

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Total Earned Payout"
              value={formatCurrency(data.summary.totalEarnedPayout)}
              detail="Current earned payout across the tracked rep population."
              icon={DollarSign}
              tone="emerald"
            />
            <KpiCard
              title="Total Payout At Risk"
              value={formatCurrency(data.summary.totalPayoutAtRisk)}
              detail="Unsecured payout opportunity if reps do not close gaps."
              icon={AlertTriangle}
              tone="amber"
            />
            <KpiCard
              title="Certified Reps"
              value={formatNumber(data.summary.certifiedReps)}
              detail="Reps with all four AK:AN certification checks marked YES."
              icon={BadgeCheck}
              tone="indigo"
            />
            <KpiCard
              title="Total Reps"
              value={formatNumber(data.summary.totalReps)}
              detail="Combined matched rep population from the current workbook set."
              icon={Users}
              tone="slate"
            />
          </div>

          <SectionIntro
            eyebrow="Dashboard Summary"
            title="Portfolio trends and data quality"
            description="These views help leadership see how much payout is secured, where certification stands, and whether missing data is distorting the current picture."
          />

          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <SummaryChartCard
                title="Payout Position"
                description="A simple read on secured payout versus exposure."
              >
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summaryChartData}>
                      <XAxis dataKey="name" tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                        <Cell fill="#10b981" />
                        <Cell fill="#f59e0b" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {summaryChartData.map((entry, index) => (
                    <div key={entry.name} className="rounded-2xl bg-slate-50 px-4 py-3">
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: index === 0 ? "#10b981" : "#f59e0b" }}
                        />
                        {entry.name}
                      </div>
                      <p className="mt-2 text-lg font-semibold text-slate-900">
                        {formatCurrency(entry.value)}
                      </p>
                    </div>
                  ))}
                </div>
              </SummaryChartCard>
            </div>

            <div className="xl:col-span-3">
              <SummaryChartCard
                title="Certification Mix"
                description="Certified vs not-certified distribution."
              >
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={certificationChartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={86}
                        paddingAngle={3}
                      >
                        {certificationChartData.map((entry, index) => (
                          <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatNumber(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 grid gap-2">
                  {certificationChartData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                        />
                        {entry.name}
                      </div>
                      <span className="font-medium text-slate-900">{formatNumber(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </SummaryChartCard>
            </div>

            <div className="xl:col-span-4">
              <SummaryChartCard
                title="Data Source"
                description="Current workbook folder and backend readiness."
              >
                <div className="space-y-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Workbook Folder
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-900">{data.summary.sourceFolder}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Files Detected
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {data.summary.workbookFiles.length ? (
                        data.summary.workbookFiles.map((file) => (
                          <StatusBadge key={file} label={file} tone="info" />
                        ))
                      ) : (
                        <StatusBadge label="No files found" tone="warning" />
                      )}
                    </div>
                  </div>
                </div>
              </SummaryChartCard>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <SummaryChartCard
                title="Missing Metrics"
                description="Count of reps missing required metrics used in incentive evaluation."
              >
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={missingMetricChartData} layout="vertical" margin={{ left: 12 }}>
                      <XAxis type="number" hide />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={130}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip formatter={(value) => formatNumber(value)} />
                      <Bar dataKey="value" fill="#6366f1" radius={[0, 10, 10, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </SummaryChartCard>
            </div>

            <div className="xl:col-span-5">
              <SummaryChartCard
                title="Closest to Qualifying"
                description="The smallest remaining gaps across the current rep population."
              >
                <div className="space-y-3">
                  {data.closestEntries.length ? (
                    data.closestEntries.map((entry) => (
                      <div
                        key={`${entry.metric}-${entry.attuid}-${entry.repName}`}
                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{entry.repName}</p>
                          <p className="text-sm text-slate-500">{titleCase(entry.metric)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-slate-900">{formatNumber(entry.gap)}</p>
                          <p className="text-xs text-slate-500">gap remaining</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <EmptyBlock
                      title="No near-qualifiers"
                      description="Closest-to-qualifying insights will appear here once data is available."
                    />
                  )}
                </div>
              </SummaryChartCard>
            </div>
          </div>

          <SectionIntro
            eyebrow="Action Queue"
            title="Manager priorities"
            description="The most actionable rep groups to focus on next: near-qualifiers, large payout opportunities, and certification blockers."
          />

          <div className="grid gap-4 xl:grid-cols-3">
            <ActionInsightCard
              title="Closest to Qualifying"
              description="Reps with the smallest remaining gap to a payout threshold."
              icon={Target}
            >
              <div className="space-y-3">
                {data.closestEntries.slice(0, 4).map((entry) => (
                  <div key={`${entry.metric}-${entry.repName}`} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{entry.repName}</p>
                      <p className="text-xs text-slate-500">{titleCase(entry.metric)}</p>
                    </div>
                    <StatusBadge label={`${formatNumber(entry.gap)} gap`} tone="warning" />
                  </div>
                ))}
              </div>
            </ActionInsightCard>

            <ActionInsightCard
              title="Highest Payout Opportunity"
              description="Largest unsecured payout if the current gap remains unresolved."
              icon={ArrowUpRight}
            >
              <div className="space-y-3">
                {data.topAtRisk.slice(0, 4).map((rep) => (
                  <div key={rep.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{rep.name}</p>
                      <p className="text-xs text-slate-500">{rep.attuid}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(rep.payouts.totalAtRisk)}
                      </p>
                      <p className="text-xs text-slate-500">{rep.certificationStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ActionInsightCard>

            <ActionInsightCard
              title="Certification Blockers"
              description="Non-certified reps with the most certification checks still failing."
              icon={Gauge}
            >
              <div className="space-y-3">
                {data.certificationBlockers.slice(0, 4).map((rep) => (
                  <div key={rep.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{rep.name}</p>
                      <p className="text-xs text-slate-500">{rep.attuid}</p>
                    </div>
                    <StatusBadge
                      label={`${rep.failedCertificationChecks.length} blockers`}
                      tone="danger"
                    />
                  </div>
                ))}
              </div>
            </ActionInsightCard>
          </div>

          <SectionIntro
            eyebrow="Rep Analysis"
            title="Filter and investigate the rep population"
            description="Use the controls below to narrow the table and click a rep row to open a detailed incentive breakdown."
          />

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <FilterBar
              filters={filters}
              setFilters={setFilters}
              resetFilters={() =>
                setFilters({
                  certification: "all",
                  qualification: "all",
                  metric: "all",
                  highRiskOnly: false
                })
              }
            />

            {filteredReps.length ? (
              <RepTable
                reps={filteredReps}
                onRowClick={setSelectedRep}
                sorting={sorting}
                setSorting={setSorting}
              />
            ) : (
              <EmptyState
                title="No reps match the current filters"
                description="Clear or adjust the filters to see more of the rep population."
              />
            )}
          </motion.div>
        </div>
      )}

      <RepDetailDrawer rep={selectedRep} open={Boolean(selectedRep)} onOpenChange={(open) => !open && setSelectedRep(null)} />
    </AppShell>
  );
}
