const { WORKBOOK_TYPES } = require("./parser");

const INCENTIVE_CONFIG = {
  marketType: "outOfFootprint",
  excludesFiberLogic: true,
  thresholds: {
    internetAirPostedSalesBuffer: 3,
    parPercent: 85,
    nextUpPercent: 80,
    directvPostedSales: 3,
    convergedAttainmentPercent: 125
  },
  payoutTiers: {
    notCertified: {
      internetAir: 75,
      par: 75,
      nextUp: 50,
      directv: 50,
      convergedBonus: 200
    },
    certified: {
      internetAir: 150,
      par: 150,
      nextUp: 100,
      directv: 100,
      convergedBonus: 400
    }
  }
};

const FIELD_MAPPINGS = {
  identity: {
    repName: {
      keys: [
        "employeeName",
        "repName",
        "name",
        "fullName",
        "salesRep",
        "sellerName",
        "employee"
      ]
    },
    attuid: {
      keys: ["attuid", "attUid", "uid", "employeeId", "userId", "attUidNumber"]
    }
  },
  certification: {
    overallAttainment: {
      label: "Overall attainment check",
      keys: ["overallAttainmentCheck", "overallAttainment", "overallCheck"],
      columns: ["AK"]
    },
    voice: {
      label: "Voice check",
      keys: ["voiceCheck", "voiceCertificationCheck", "voice"],
      columns: ["AL"]
    },
    data: {
      label: "Data check",
      keys: ["dataCheck", "dataCertificationCheck", "data"],
      columns: ["AM"]
    },
    videoAia: {
      label: "Video + AIA check",
      keys: ["videoAiaCheck", "videoAndAiaCheck", "videoAia", "videoPlusAia"],
      columns: ["AN"]
    }
  },
  metrics: {
    voiceAttainment: {
      keys: [
        "voiceAttainment",
        "voiceAttainmentPercent",
        "voiceProjectedAttainment",
        "voicePercentToTarget"
      ]
    },
    internetAttainment: {
      keys: [
        "attInternetAttainment",
        "internetAttainment",
        "internetAirAttainment",
        "attInternetAirAttainment",
        "internetAttainmentPercent",
        "internetAirAttainmentPercent"
      ]
    },
    parActualPercent: {
      keys: ["parActual", "parActualPercent", "parAttachRate", "parPercent", "par"]
    },
    nextUpActualPercent: {
      keys: [
        "nextUpActual",
        "nextUpActualPercent",
        "nextUpAttachRate",
        "nextUpPercent",
        "nextUp"
      ]
    },
    directvPostedSales: {
      keys: ["directvPostedSales", "directvPosts", "directvSales", "directv"]
    },
    internetAirAssignedTarget: {
      keys: [
        "assignedTarget",
        "attInternetAssignedTarget",
        "internetAssignedTarget",
        "internetAirAssignedTarget",
        "assignedInternetTarget"
      ]
    },
    internetAirPostedSales: {
      keys: [
        "postedSales",
        "attInternetPostedSales",
        "internetPostedSales",
        "internetAirPostedSales",
        "postedInternetSales"
      ]
    }
  }
};

const CERTIFICATION_CHECK_ORDER = [
  "overallAttainment",
  "voice",
  "data",
  "videoAia"
];

const EVALUATION_KEYS = [
  "internetAir",
  "par",
  "nextUp",
  "directv",
  "convergedBonus"
];

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function normalizeName(value) {
  return normalizeText(value).replace(/[^a-z0-9 ]/g, "");
}

function normalizeAttuid(value) {
  return normalizeText(value).replace(/[^a-z0-9]/g, "");
}

function getFirstPresentValue(sources) {
  for (const value of sources) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return value;
    }
  }

  return "";
}

function pickField(record, mapping) {
  if (!record) {
    return "";
  }

  return getFirstPresentValue(
    (mapping.keys || []).map((key) => record.values[key]).concat(
      (mapping.columns || []).map((column) => record.columns[column])
    )
  );
}

function pickColumnFirstField(record, mapping) {
  if (!record) {
    return "";
  }

  return getFirstPresentValue(
    (mapping.columns || []).map((column) => record.columns[column]).concat(
      (mapping.keys || []).map((key) => record.values[key])
    )
  );
}

function parseNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const numericValue = Number(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(numericValue) ? numericValue : null;
}

function parsePercent(value) {
  return parseNumber(value);
}

function isYes(value) {
  return normalizeText(value) === "yes";
}

function buildGap(required, actual) {
  if (required === null || actual === null) {
    return null;
  }

  return Math.max(0, required - actual);
}

function buildBooleanGapEvaluation({ actual, threshold }) {
  const gap = buildGap(threshold, actual);

  return {
    qualified: gap === 0 && actual !== null,
    gap,
    threshold,
    actual
  };
}

function getRepIdentity(record) {
  const repName = pickField(record, FIELD_MAPPINGS.identity.repName);
  const attuid = pickField(record, FIELD_MAPPINGS.identity.attuid);

  return {
    repName,
    attuid,
    normalizedName: normalizeName(repName),
    normalizedAttuid: normalizeAttuid(attuid)
  };
}

function validateCertification(connectivityRecord) {
  const checks = Object.fromEntries(
    CERTIFICATION_CHECK_ORDER.map((key) => {
      const mapping = FIELD_MAPPINGS.certification[key];
      const value = pickColumnFirstField(connectivityRecord, mapping);

      return [
        key,
        {
          label: mapping.label,
          value,
          passed: isYes(value),
          sourceColumns: mapping.columns
        }
      ];
    })
  );

  const failedChecks = CERTIFICATION_CHECK_ORDER
    .map((key) => checks[key])
    .filter((check) => !check.passed)
    .map((check) => check.label);

  return {
    isCertified: failedChecks.length === 0,
    status: failedChecks.length === 0 ? "Certified" : "Not Certified",
    checks,
    reason:
      failedChecks.length === 0
        ? "Certified"
        : `${failedChecks.join(", ")} not YES`
  };
}

function evaluateInternetAir(metrics) {
  const requiredPostedSales =
    metrics.internetAirAssignedTarget === null
      ? null
      : metrics.internetAirAssignedTarget + INCENTIVE_CONFIG.thresholds.internetAirPostedSalesBuffer;
  const gap = buildGap(requiredPostedSales, metrics.internetAirPostedSales);

  return {
    qualified: gap === 0 && requiredPostedSales !== null && metrics.internetAirPostedSales !== null,
    requiredPostedSales,
    gap,
    assignedTarget: metrics.internetAirAssignedTarget,
    postedSales: metrics.internetAirPostedSales
  };
}

function evaluatePar(metrics) {
  return buildBooleanGapEvaluation({
    actual: metrics.parActualPercent,
    threshold: INCENTIVE_CONFIG.thresholds.parPercent
  });
}

function evaluateNextUp(metrics) {
  return buildBooleanGapEvaluation({
    actual: metrics.nextUpActualPercent,
    threshold: INCENTIVE_CONFIG.thresholds.nextUpPercent
  });
}

function evaluateDirectv(metrics) {
  return buildBooleanGapEvaluation({
    actual: metrics.directvPostedSales,
    threshold: INCENTIVE_CONFIG.thresholds.directvPostedSales
  });
}

function evaluateConvergedBonus(metrics) {
  const threshold = INCENTIVE_CONFIG.thresholds.convergedAttainmentPercent;
  const voiceGap = buildGap(threshold, metrics.voiceAttainment);
  const internetGap = buildGap(threshold, metrics.internetAttainment);

  return {
    qualified:
      voiceGap === 0 &&
      internetGap === 0 &&
      metrics.voiceAttainment !== null &&
      metrics.internetAttainment !== null,
    threshold,
    voiceAttainment: metrics.voiceAttainment,
    internetAttainment: metrics.internetAttainment,
    voiceGap,
    internetGap
  };
}

function getMetricSnapshot(historicalRecord) {
  return {
    voiceAttainment: parsePercent(pickField(historicalRecord, FIELD_MAPPINGS.metrics.voiceAttainment)),
    internetAttainment: parsePercent(
      pickField(historicalRecord, FIELD_MAPPINGS.metrics.internetAttainment)
    ),
    parActualPercent: parsePercent(
      pickField(historicalRecord, FIELD_MAPPINGS.metrics.parActualPercent)
    ),
    nextUpActualPercent: parsePercent(
      pickField(historicalRecord, FIELD_MAPPINGS.metrics.nextUpActualPercent)
    ),
    directvPostedSales: parseNumber(
      pickField(historicalRecord, FIELD_MAPPINGS.metrics.directvPostedSales)
    ),
    internetAirAssignedTarget: parseNumber(
      pickField(historicalRecord, FIELD_MAPPINGS.metrics.internetAirAssignedTarget)
    ),
    internetAirPostedSales: parseNumber(
      pickField(historicalRecord, FIELD_MAPPINGS.metrics.internetAirPostedSales)
    )
  };
}

function buildQualificationFlags(evaluations) {
  return {
    internetAirQualified: evaluations.internetAir.qualified,
    parQualified: evaluations.par.qualified,
    nextUpQualified: evaluations.nextUp.qualified,
    directvQualified: evaluations.directv.qualified,
    convergedBonusQualified: evaluations.convergedBonus.qualified
  };
}

function buildPayouts(certification, evaluations) {
  const payoutTier =
    INCENTIVE_CONFIG.payoutTiers[certification.isCertified ? "certified" : "notCertified"];

  const earnedByCategory = Object.fromEntries(
    EVALUATION_KEYS.map((key) => [key, evaluations[key].qualified ? payoutTier[key] : 0])
  );
  const atRiskByCategory = Object.fromEntries(
    EVALUATION_KEYS.map((key) => [key, evaluations[key].qualified ? 0 : payoutTier[key]])
  );
  const totalEarned = Object.values(earnedByCategory).reduce((sum, value) => sum + value, 0);
  const totalAtRisk = Object.values(atRiskByCategory).reduce((sum, value) => sum + value, 0);

  return {
    tier: certification.status,
    payoutTier,
    earnedByCategory,
    totalEarned,
    atRiskByCategory,
    totalAtRisk
  };
}

function buildGapSummary(evaluations) {
  return {
    internetAirGap: evaluations.internetAir.gap,
    internetAirRequiredPostedSales: evaluations.internetAir.requiredPostedSales,
    parGap: evaluations.par.gap,
    nextUpGap: evaluations.nextUp.gap,
    directvGap: evaluations.directv.gap,
    convergedBonus: {
      voiceGap: evaluations.convergedBonus.voiceGap,
      internetGap: evaluations.convergedBonus.internetGap
    }
  };
}

function buildMissingMetrics(metrics) {
  return Object.entries(metrics)
    .filter(([, value]) => value === null)
    .map(([key]) => key);
}

function calculateRepIncentives({ connectivityRecord, historicalRecord, matchedBy }) {
  const connectivityIdentity = getRepIdentity(connectivityRecord);
  const historicalIdentity = getRepIdentity(historicalRecord);
  const identity = {
    repName: historicalIdentity.repName || connectivityIdentity.repName || "",
    attuid: historicalIdentity.attuid || connectivityIdentity.attuid || ""
  };

  const certification = validateCertification(connectivityRecord);
  const metrics = getMetricSnapshot(historicalRecord);
  const evaluations = {
    internetAir: evaluateInternetAir(metrics),
    par: evaluatePar(metrics),
    nextUp: evaluateNextUp(metrics),
    directv: evaluateDirectv(metrics),
    convergedBonus: evaluateConvergedBonus(metrics)
  };
  const qualificationFlags = buildQualificationFlags(evaluations);
  const payouts = buildPayouts(certification, evaluations);

  return {
    id: identity.attuid || identity.repName || `${matchedBy || "unmatched"}-rep`,
    repName: identity.repName,
    attuid: identity.attuid,
    matchedRecords: {
      matchedBy,
      connectivity: connectivityRecord
        ? {
            found: true,
            sheetName: connectivityRecord.sheetName,
            rowNumber: connectivityRecord.rowNumber
          }
        : {
            found: false
          },
      historical: historicalRecord
        ? {
            found: true,
            sheetName: historicalRecord.sheetName,
            rowNumber: historicalRecord.rowNumber
          }
        : {
            found: false
          }
    },
    certification,
    metrics,
    missingMetrics: buildMissingMetrics(metrics),
    evaluations,
    qualificationFlags,
    gaps: buildGapSummary(evaluations),
    payouts
  };
}

function findMatch(record, candidates, usedIndexes) {
  const identity = getRepIdentity(record);

  if (identity.normalizedAttuid) {
    const attuidMatch = candidates.find((candidate) => {
      if (usedIndexes.has(candidate.index)) {
        return false;
      }

      return candidate.identity.normalizedAttuid === identity.normalizedAttuid;
    });

    if (attuidMatch) {
      return {
        record: attuidMatch.record,
        index: attuidMatch.index,
        matchedBy: "attuid"
      };
    }
  }

  if (identity.normalizedName) {
    const nameMatch = candidates.find((candidate) => {
      if (usedIndexes.has(candidate.index)) {
        return false;
      }

      return candidate.identity.normalizedName === identity.normalizedName;
    });

    if (nameMatch) {
      return {
        record: nameMatch.record,
        index: nameMatch.index,
        matchedBy: "name"
      };
    }
  }

  return null;
}

function buildRepResults(data) {
  const connectivityWorkbook = data.workbooks[WORKBOOK_TYPES.CONNECTIVITY_DETAILS];
  const historicalWorkbook = data.workbooks[WORKBOOK_TYPES.HISTORICAL_ANALYSIS];
  const connectivityRows = connectivityWorkbook?.primaryDataset?.rows || [];
  const historicalRows = historicalWorkbook?.primaryDataset?.rows || [];

  const connectivityCandidates = connectivityRows.map((record, index) => ({
    index,
    record,
    identity: getRepIdentity(record)
  }));
  const historicalCandidates = historicalRows.map((record, index) => ({
    index,
    record,
    identity: getRepIdentity(record)
  }));

  const results = [];
  const usedConnectivityIndexes = new Set();

  for (const historicalCandidate of historicalCandidates) {
    const match = findMatch(
      historicalCandidate.record,
      connectivityCandidates,
      usedConnectivityIndexes
    );

    if (match) {
      usedConnectivityIndexes.add(match.index);
    }

    results.push(
      calculateRepIncentives({
        connectivityRecord: match?.record || null,
        historicalRecord: historicalCandidate.record,
        matchedBy: match?.matchedBy || "historicalOnly"
      })
    );
  }

  for (const connectivityCandidate of connectivityCandidates) {
    if (usedConnectivityIndexes.has(connectivityCandidate.index)) {
      continue;
    }

    results.push(
      calculateRepIncentives({
        connectivityRecord: connectivityCandidate.record,
        historicalRecord: null,
        matchedBy: "connectivityOnly"
      })
    );
  }

  return results.sort((left, right) => left.repName.localeCompare(right.repName));
}

function getClosestRepEntries(reps, accessor, count = 5) {
  return reps
    .map((rep) => ({
      repName: rep.repName,
      attuid: rep.attuid,
      gap: accessor(rep)
    }))
    .filter((entry) => entry.gap !== null && entry.gap > 0)
    .sort((left, right) => left.gap - right.gap)
    .slice(0, count);
}

function buildSummary(reps) {
  const missingMetricCounts = {
    voiceAttainment: reps.filter((rep) => rep.metrics.voiceAttainment === null).length,
    internetAttainment: reps.filter((rep) => rep.metrics.internetAttainment === null).length,
    parActualPercent: reps.filter((rep) => rep.metrics.parActualPercent === null).length,
    nextUpActualPercent: reps.filter((rep) => rep.metrics.nextUpActualPercent === null).length,
    directvPostedSales: reps.filter((rep) => rep.metrics.directvPostedSales === null).length,
    internetAirAssignedTarget: reps.filter((rep) => rep.metrics.internetAirAssignedTarget === null).length,
    internetAirPostedSales: reps.filter((rep) => rep.metrics.internetAirPostedSales === null).length
  };

  return {
    totalReps: reps.length,
    certifiedReps: reps.filter((rep) => rep.certification.isCertified).length,
    nonCertifiedReps: reps.filter((rep) => !rep.certification.isCertified).length,
    totalEarnedPayout: reps.reduce((sum, rep) => sum + rep.payouts.totalEarned, 0),
    totalPayoutAtRisk: reps.reduce((sum, rep) => sum + rep.payouts.totalAtRisk, 0),
    missingMetricCounts,
    closestToQualifying: {
      internetAir: getClosestRepEntries(reps, (rep) => rep.gaps.internetAirGap),
      par: getClosestRepEntries(reps, (rep) => rep.gaps.parGap),
      nextUp: getClosestRepEntries(reps, (rep) => rep.gaps.nextUpGap),
      directv: getClosestRepEntries(reps, (rep) => rep.gaps.directvGap),
      convergedVoice: getClosestRepEntries(reps, (rep) => rep.gaps.convergedBonus.voiceGap),
      convergedInternet: getClosestRepEntries(reps, (rep) => rep.gaps.convergedBonus.internetGap)
    }
  };
}

function buildAnalysis(data) {
  const reps = buildRepResults(data);

  return {
    config: INCENTIVE_CONFIG,
    mappings: FIELD_MAPPINGS,
    reps,
    summary: buildSummary(reps)
  };
}

module.exports = {
  FIELD_MAPPINGS,
  INCENTIVE_CONFIG,
  buildAnalysis,
  buildRepResults,
  buildSummary,
  calculateRepIncentives,
  evaluateConvergedBonus,
  evaluateDirectv,
  evaluateInternetAir,
  evaluateNextUp,
  evaluatePar,
  normalizeAttuid,
  normalizeName,
  validateCertification
};
