const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const { buildAnalysis } = require("./business-rules");
const { parseWorkbook, WORKBOOK_TYPES } = require("./parser");
const store = require("./storage");

const app = express();
const PORT = process.env.PORT || 3000;
const uploadsDir = path.join(__dirname, "uploads");
const SUPPORTED_EXTENSIONS = new Set([".xlsx", ".xls"]);

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function listWorkbookFiles() {
  return fs
    .readdirSync(uploadsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((fileName) => SUPPORTED_EXTENSIONS.has(path.extname(fileName).toLowerCase()));
}

function loadWorkbooksFromFolder() {
  const workbookFiles = listWorkbookFiles();
  store.resetData();

  for (const fileName of workbookFiles) {
    const fullPath = path.join(uploadsDir, fileName);
    const parsed = parseWorkbook(fullPath, fileName);
    store.setWorkbook(parsed);
  }

  return {
    workbookFiles,
    data: store.getData()
  };
}

function getAnalysisOrNull() {
  const { workbookFiles, data } = loadWorkbooksFromFolder();
  const hasKnownWorkbook =
    Boolean(data.workbooks[WORKBOOK_TYPES.CONNECTIVITY_DETAILS]) ||
    Boolean(data.workbooks[WORKBOOK_TYPES.HISTORICAL_ANALYSIS]);

  if (!hasKnownWorkbook) {
    return {
      analysis: null,
      workbookFiles
    };
  }

  return {
    analysis: buildAnalysis(data),
    workbookFiles
  };
}

function requireAnalysis(req, res, next) {
  const { analysis, workbookFiles } = getAnalysisOrNull();

  if (!analysis) {
    return res.status(404).json({
      ok: false,
      message: "No supported workbook files found in the uploads folder.",
      folder: uploadsDir,
      workbookFiles
    });
  }

  req.analysis = analysis;
  req.workbookFiles = workbookFiles;
  return next();
}

app.get("/api/health", (req, res) => {
  const { workbookFiles } = getAnalysisOrNull();

  res.json({
    ok: true,
    message: "Server is running",
    folder: uploadsDir,
    workbookFiles
  });
});

app.get("/api/summary", requireAnalysis, (req, res) => {
  const data = store.getData();

  return res.json({
    ok: true,
    summary: {
      certifiedCount: req.analysis.summary.certifiedReps,
      totalPayoutRows: req.analysis.summary.totalReps,
      projectedPayout: req.analysis.summary.totalEarnedPayout,
      ...req.analysis.summary,
      sourceFolder: uploadsDir,
      workbookFiles: req.workbookFiles,
      uploadedFiles: {
        connectivityDetails: data.workbooks[WORKBOOK_TYPES.CONNECTIVITY_DETAILS]?.meta || null,
        historicalAnalysis: data.workbooks[WORKBOOK_TYPES.HISTORICAL_ANALYSIS]?.meta || null
      }
    }
  });
});

app.get("/api/reps", requireAnalysis, (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  let reps = req.analysis.reps;

  if (q) {
    reps = reps.filter((rep) => JSON.stringify(rep).toLowerCase().includes(q));
  }

  return res.json({
    ok: true,
    reps,
    meta: {
      total: reps.length,
      sourceFolder: uploadsDir,
      workbookFiles: req.workbookFiles,
      config: req.analysis.config,
      mappings: req.analysis.mappings
    }
  });
});

app.get("/api/payouts", requireAnalysis, (req, res) => {
  const payouts = req.analysis.reps.map((rep) => ({
    repName: rep.repName,
    attuid: rep.attuid,
    tier: rep.payouts.tier,
    totalEarned: rep.payouts.totalEarned,
    totalAtRisk: rep.payouts.totalAtRisk,
    internetAirEarned: rep.payouts.earnedByCategory.internetAir,
    parEarned: rep.payouts.earnedByCategory.par,
    nextUpEarned: rep.payouts.earnedByCategory.nextUp,
    directvEarned: rep.payouts.earnedByCategory.directv,
    convergedBonusEarned: rep.payouts.earnedByCategory.convergedBonus
  }));

  return res.json({ ok: true, payouts });
});

app.get("/api/certs", requireAnalysis, (req, res) => {
  const certs = req.analysis.reps.map((rep) => ({
    repName: rep.repName,
    attuid: rep.attuid,
    status: rep.certification.status,
    reason: rep.certification.reason,
    overallAttainmentCheck: rep.certification.checks.overallAttainment.value,
    voiceCheck: rep.certification.checks.voice.value,
    dataCheck: rep.certification.checks.data.value,
    videoAiaCheck: rep.certification.checks.videoAia.value,
    matchedBy: rep.matchedRecords.matchedBy
  }));

  return res.json({ ok: true, certs });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Reading workbook files from ${uploadsDir}`);
});
