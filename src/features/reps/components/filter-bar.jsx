import { Funnel, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function FilterBar({ filters, setFilters, resetFilters }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <Funnel className="h-4 w-4 text-indigo-600" />
          Filter the rep table for manager actions
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
          <Select
            value={filters.certification}
            onValueChange={(value) => setFilters((current) => ({ ...current, certification: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Certification" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All certification</SelectItem>
              <SelectItem value="certified">Certified only</SelectItem>
              <SelectItem value="notCertified">Not certified</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.qualification}
            onValueChange={(value) => setFilters((current) => ({ ...current, qualification: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Qualification" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All qualification</SelectItem>
              <SelectItem value="qualified">Fully qualified</SelectItem>
              <SelectItem value="atRisk">At risk</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.metric}
            onValueChange={(value) => setFilters((current) => ({ ...current, metric: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Missing metric" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All metrics</SelectItem>
              <SelectItem value="parActualPercent">Missing PAR</SelectItem>
              <SelectItem value="nextUpActualPercent">Missing Next Up</SelectItem>
              <SelectItem value="directvPostedSales">Missing DirecTV</SelectItem>
              <SelectItem value="convergedBonus">Missing Converged Bonus</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant={filters.highRiskOnly ? "default" : "secondary"}
            onClick={() =>
              setFilters((current) => ({ ...current, highRiskOnly: !current.highRiskOnly }))
            }
          >
            <Sparkles className="h-4 w-4" />
            Highest payout at risk
          </Button>

          <Button variant="ghost" onClick={resetFilters}>
            Clear Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
