import { CheckCircle2, XCircle } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CertificationChecksCard({ checks }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Certification Checks</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-2">
        {Object.values(checks).map((check) => (
          <div
            key={check.label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3"
          >
            <div>
              <p className="font-medium text-slate-900">{check.label}</p>
              <p className="text-sm text-slate-500">Source: {check.sourceColumns?.join(", ")}</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
              {check.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-500" />
              )}
              <span className={check.passed ? "text-emerald-700" : "text-rose-700"}>{check.value || "N/A"}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
