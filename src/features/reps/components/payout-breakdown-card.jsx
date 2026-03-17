import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export function PayoutBreakdownCard({ rep }) {
  const earnedEntries = Object.entries(rep.payouts.earnedByCategory || {});
  const atRiskEntries = Object.entries(rep.payouts.atRiskByCategory || {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payout Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 pt-2">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Earned Payout
            </p>
            <p className="mt-2 text-2xl font-semibold text-emerald-900">
              {formatCurrency(rep.payouts.totalEarned)}
            </p>
          </div>
          <div className="rounded-2xl bg-rose-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
              Payout At Risk
            </p>
            <p className="mt-2 text-2xl font-semibold text-rose-900">
              {formatCurrency(rep.payouts.totalAtRisk)}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold text-slate-700">Earned by category</p>
            <div className="space-y-2">
              {earnedEntries.map(([key, value]) => (
                <div key={key} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium capitalize text-slate-600">{key}</span>
                  <span className="text-sm font-semibold text-slate-900">{formatCurrency(value)}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-slate-700">At risk by category</p>
            <div className="space-y-2">
              {atRiskEntries.map(([key, value]) => (
                <div key={key} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium capitalize text-slate-600">{key}</span>
                  <span className="text-sm font-semibold text-slate-900">{formatCurrency(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
