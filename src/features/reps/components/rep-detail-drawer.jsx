import { AlertTriangle, DatabaseZap, UserRound } from "lucide-react";

import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CertificationChecksCard } from "@/features/reps/components/certification-checks-card";
import { MetricGapCard } from "@/features/reps/components/metric-gap-card";
import { PayoutBreakdownCard } from "@/features/reps/components/payout-breakdown-card";
import { StatusBadge } from "@/features/dashboard/components/status-badge";

export function RepDetailDrawer({ rep, open, onOpenChange }) {
  if (!rep) {
    return null;
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <div className="min-w-0">
            <DrawerTitle>{rep.name}</DrawerTitle>
            <DrawerDescription>{rep.attuid}</DrawerDescription>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusBadge label={rep.certificationStatus} tone={rep.certified ? "success" : "danger"} />
              <StatusBadge label={rep.overallStatus.label} tone={rep.overallStatus.tone} />
            </div>
          </div>
        </DrawerHeader>

        <DrawerBody>
          <div className="space-y-6">
            <Card>
              <CardContent className="grid gap-4 p-5 md:grid-cols-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <UserRound className="h-4 w-4" />
                    Identity
                  </div>
                  <p className="mt-3 text-base font-semibold text-slate-900">{rep.name}</p>
                  <p className="text-sm text-slate-500">{rep.attuid}</p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <DatabaseZap className="h-4 w-4" />
                    Match Source
                  </div>
                  <p className="mt-3 text-base font-semibold capitalize text-slate-900">
                    {rep.matchedRecords?.matchedBy || "Unknown"}
                  </p>
                  <p className="text-sm text-slate-500">
                    Connectivity: {rep.matchedRecords?.connectivity?.found ? "Matched" : "Missing"}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <AlertTriangle className="h-4 w-4" />
                    Missing Conditions
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {rep.missingMetrics.length ? (
                      rep.missingMetrics.map((metric) => (
                        <Badge key={metric} tone="warning" className="normal-case tracking-normal">
                          {metric}
                        </Badge>
                      ))
                    ) : (
                      <Badge tone="success" className="normal-case tracking-normal">
                        No missing metrics
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 2xl:grid-cols-2">
              <CertificationChecksCard checks={rep.certificationChecks} />
              <MetricGapCard rep={rep} />
            </div>

            <PayoutBreakdownCard rep={rep} />
          </div>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
