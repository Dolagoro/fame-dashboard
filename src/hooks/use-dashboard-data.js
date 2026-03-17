import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";

import { fetchHealth, fetchReps, fetchSummary } from "@/api/client";
import { buildDashboardModel } from "@/lib/normalize";

export function useDashboardData() {
  const results = useQueries({
    queries: [
      { queryKey: ["summary"], queryFn: fetchSummary },
      { queryKey: ["reps"], queryFn: fetchReps },
      { queryKey: ["health"], queryFn: fetchHealth }
    ]
  });

  const [summaryQuery, repsQuery, healthQuery] = results;

  const isLoading = results.some((query) => query.isLoading);
  const isFetching = results.some((query) => query.isFetching);
  const error = results.find((query) => query.error)?.error || null;

  const data = useMemo(() => {
    if (!summaryQuery.data || !repsQuery.data || !healthQuery.data) {
      return null;
    }

    return buildDashboardModel({
      summary: summaryQuery.data.summary,
      reps: repsQuery.data.reps,
      health: healthQuery.data
    });
  }, [summaryQuery.data, repsQuery.data, healthQuery.data]);

  return {
    data,
    isLoading,
    isFetching,
    error,
    refetchAll: async () => {
      await Promise.all(results.map((query) => query.refetch()));
    }
  };
}
