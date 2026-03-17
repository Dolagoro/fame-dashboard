function buildStatusTone(qualified, fallback = "neutral") {
  if (qualified === true) {
    return "success";
  }

  if (qualified === false) {
    return "danger";
  }

  return fallback;
}

function buildOverallStatus(rep) {
  const allQualified = Object.values(rep.qualificationFlags || {}).every(Boolean);

  if (allQualified && rep.certification?.isCertified) {
    return {
      label: "Fully Qualified",
      tone: "success"
    };
  }

  if (rep.payouts?.totalAtRisk > 0) {
    return {
      label: "At Risk",
      tone: "warning"
    };
  }

  if (!rep.certification?.isCertified) {
    return {
      label: "Not Certified",
      tone: "danger"
    };
  }

  return {
    label: "In Progress",
    tone: "neutral"
  };
}

export function normalizeRep(rep) {
  const failedCertificationChecks = Object.values(rep.certification?.checks || {})
    .filter((check) => !check.passed)
    .map((check) => check.label);

  return {
    id: rep.id,
    name: rep.repName || "Unknown Rep",
    attuid: rep.attuid || "N/A",
    certified: Boolean(rep.certification?.isCertified),
    certificationStatus: rep.certification?.status || "Unknown",
    certificationReason: rep.certification?.reason || "Unavailable",
    certificationChecks: rep.certification?.checks || {},
    failedCertificationChecks,
    metrics: rep.metrics || {},
    missingMetrics: rep.missingMetrics || [],
    qualificationFlags: rep.qualificationFlags || {},
    evaluations: rep.evaluations || {},
    gaps: rep.gaps || {},
    payouts: rep.payouts || {
      totalEarned: 0,
      totalAtRisk: 0,
      earnedByCategory: {},
      atRiskByCategory: {}
    },
    matchedRecords: rep.matchedRecords || {},
    overallStatus: buildOverallStatus(rep),
    lineStatus: {
      internetAir: buildStatusTone(rep.qualificationFlags?.internetAirQualified, "warning"),
      par: buildStatusTone(rep.qualificationFlags?.parQualified, "warning"),
      nextUp: buildStatusTone(rep.qualificationFlags?.nextUpQualified, "warning"),
      directv: buildStatusTone(rep.qualificationFlags?.directvQualified, "warning"),
      convergedBonus: buildStatusTone(rep.qualificationFlags?.convergedBonusQualified, "warning")
    }
  };
}

export function normalizeSummary(summary) {
  return {
    totalEarnedPayout: summary?.totalEarnedPayout || 0,
    totalPayoutAtRisk: summary?.totalPayoutAtRisk || 0,
    certifiedReps: summary?.certifiedReps || summary?.certifiedCount || 0,
    nonCertifiedReps: summary?.nonCertifiedReps || 0,
    totalReps: summary?.totalReps || 0,
    missingMetricCounts: summary?.missingMetricCounts || {},
    closestToQualifying: summary?.closestToQualifying || {},
    workbookFiles: summary?.workbookFiles || [],
    sourceFolder: summary?.sourceFolder || "",
    uploadedFiles: summary?.uploadedFiles || {}
  };
}

export function buildDashboardModel({ summary, reps, health }) {
  const normalizedSummary = normalizeSummary(summary);
  const normalizedReps = reps.map(normalizeRep);
  const topAtRisk = [...normalizedReps]
    .sort((left, right) => right.payouts.totalAtRisk - left.payouts.totalAtRisk)
    .slice(0, 5);

  const closestEntries = Object.entries(normalizedSummary.closestToQualifying)
    .flatMap(([metric, entries]) =>
      entries.map((entry) => ({
        ...entry,
        metric
      }))
    )
    .sort((left, right) => left.gap - right.gap)
    .slice(0, 6);

  const certificationBlockers = normalizedReps
    .filter((rep) => !rep.certified)
    .sort((left, right) => right.failedCertificationChecks.length - left.failedCertificationChecks.length)
    .slice(0, 5);

  return {
    summary: normalizedSummary,
    reps: normalizedReps,
    health,
    topAtRisk,
    closestEntries,
    certificationBlockers
  };
}
