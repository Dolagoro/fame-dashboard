import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricProgressBar } from "@/features/dashboard/components/metric-progress-bar";
import { formatNumber, formatPercent } from "@/lib/utils";

export function MetricGapCard({ rep }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Metric Gaps</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-2">
        <MetricProgressBar
          label="Voice Attainment"
          value={rep.metrics.voiceAttainment}
          target={125}
          suffix="%"
          tone={rep.qualificationFlags.convergedBonusQualified ? "emerald" : "amber"}
        />
        <MetricProgressBar
          label="Internet Attainment"
          value={rep.metrics.internetAttainment}
          target={125}
          suffix="%"
          tone={rep.qualificationFlags.convergedBonusQualified ? "emerald" : "amber"}
        />
        <MetricProgressBar
          label="PAR"
          value={rep.metrics.parActualPercent}
          target={85}
          suffix="%"
          tone={rep.qualificationFlags.parQualified ? "emerald" : "amber"}
        />
        <MetricProgressBar
          label="Next Up"
          value={rep.metrics.nextUpActualPercent}
          target={80}
          suffix="%"
          tone={rep.qualificationFlags.nextUpQualified ? "emerald" : "amber"}
        />

        <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Internet Air Gap
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {formatNumber(rep.gaps.internetAirGap)}
            </p>
            <p className="text-sm text-slate-500">
              Required posted sales: {formatNumber(rep.gaps.internetAirRequiredPostedSales)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              DirecTV Gap
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {formatNumber(rep.gaps.directvGap)}
            </p>
            <p className="text-sm text-slate-500">
              Current posted sales: {formatNumber(rep.metrics.directvPostedSales)}
            </p>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">PAR Gap</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{formatPercent(rep.gaps.parGap)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Next Up Gap
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {formatPercent(rep.gaps.nextUpGap)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
