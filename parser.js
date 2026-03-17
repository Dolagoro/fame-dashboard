const XLSX = require("xlsx");

const WORKBOOK_TYPES = {
  CONNECTIVITY_DETAILS: "connectivityDetails",
  HISTORICAL_ANALYSIS: "historicalAnalysis",
  UNKNOWN: "unknown"
};

const SHEET_CANDIDATES = {
  [WORKBOOK_TYPES.CONNECTIVITY_DETAILS]: [
    "connectivity details",
    "fame connectivity",
    "connectivity",
    "details"
  ],
  [WORKBOOK_TYPES.HISTORICAL_ANALYSIS]: [
    "historical analysis",
    "myresults",
    "historical",
    "analysis"
  ]
};

function normalizeKey(key) {
  return String(key || "")
    .trim()
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .replace(/\s+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^./, (char) => char.toLowerCase());
}

function normalizeCellValue(value) {
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
}

function getCellDisplayValue(sheet, address) {
  const cell = sheet[address];
  if (!cell) {
    return "";
  }

  return normalizeCellValue(cell.w ?? cell.v ?? "");
}

function columnNumberToLetter(columnNumber) {
  let current = columnNumber + 1;
  let result = "";

  while (current > 0) {
    const remainder = (current - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    current = Math.floor((current - 1) / 26);
  }

  return result;
}

function detectSheet(sheetNames, candidates) {
  for (const candidate of candidates) {
    const match = sheetNames.find((name) =>
      name.toLowerCase().includes(candidate.toLowerCase())
    );

    if (match) {
      return match;
    }
  }

  return sheetNames[0] || null;
}

function detectWorkbookType(fileName, sheetNames) {
  const haystack = `${fileName} ${sheetNames.join(" ")}`.toLowerCase();

  if (haystack.includes("connectivity details")) {
    return WORKBOOK_TYPES.CONNECTIVITY_DETAILS;
  }

  if (haystack.includes("historical analysis") || haystack.includes("myresults")) {
    return WORKBOOK_TYPES.HISTORICAL_ANALYSIS;
  }

  return WORKBOOK_TYPES.UNKNOWN;
}

function parseSheet(sheet, sheetName) {
  const ref = sheet["!ref"];
  if (!ref) {
    return {
      sheetName,
      headers: [],
      rows: []
    };
  }

  const range = XLSX.utils.decode_range(ref);
  const headers = [];

  for (let column = range.s.c; column <= range.e.c; column += 1) {
    const columnLetter = columnNumberToLetter(column);
    const headerAddress = XLSX.utils.encode_cell({ r: range.s.r, c: column });
    const originalHeader = getCellDisplayValue(sheet, headerAddress) || columnLetter;

    headers.push({
      columnLetter,
      originalHeader,
      normalizedHeader: normalizeKey(originalHeader)
    });
  }

  const rows = [];

  for (let rowNumber = range.s.r + 1; rowNumber <= range.e.r; rowNumber += 1) {
    const values = {};
    const columns = {};
    let hasData = false;

    for (let column = range.s.c; column <= range.e.c; column += 1) {
      const header = headers[column - range.s.c];
      const address = XLSX.utils.encode_cell({ r: rowNumber, c: column });
      const value = getCellDisplayValue(sheet, address);

      if (value !== "") {
        hasData = true;
      }

      values[header.normalizedHeader] = value;
      columns[header.columnLetter] = value;
    }

    if (hasData) {
      rows.push({
        sheetName,
        rowNumber: rowNumber + 1,
        values,
        columns
      });
    }
  }

  return {
    sheetName,
    headers,
    rows
  };
}

function parseWorkbook(filePath, fileName) {
  const workbook = XLSX.readFile(filePath);
  const sheetNames = workbook.SheetNames || [];
  const sourceType = detectWorkbookType(fileName, sheetNames);
  const primarySheet = detectSheet(sheetNames, SHEET_CANDIDATES[sourceType] || []);
  const parsedSheets = sheetNames.map((sheetName) =>
    parseSheet(workbook.Sheets[sheetName], sheetName)
  );

  return {
    sourceType,
    meta: {
      fileName,
      uploadedAt: new Date().toISOString(),
      primarySheet,
      sheetNames,
      sheetHeaders: parsedSheets.map((sheet) => ({
        sheetName: sheet.sheetName,
        headers: sheet.headers
      }))
    },
    primaryDataset:
      parsedSheets.find((sheet) => sheet.sheetName === primarySheet) ||
      parsedSheets[0] || {
        sheetName: null,
        headers: [],
        rows: []
      },
    sheets: parsedSheets
  };
}

module.exports = {
  WORKBOOK_TYPES,
  normalizeKey,
  parseWorkbook
};
