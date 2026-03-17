const { WORKBOOK_TYPES } = require("./parser");

function createEmptyState() {
  return {
    workbooks: {
      [WORKBOOK_TYPES.CONNECTIVITY_DETAILS]: null,
      [WORKBOOK_TYPES.HISTORICAL_ANALYSIS]: null,
      [WORKBOOK_TYPES.UNKNOWN]: []
    }
  };
}

let currentData = createEmptyState();

function setWorkbook(workbook) {
  if (workbook.sourceType === WORKBOOK_TYPES.UNKNOWN) {
    currentData.workbooks[WORKBOOK_TYPES.UNKNOWN] = [
      ...currentData.workbooks[WORKBOOK_TYPES.UNKNOWN],
      workbook
    ];
    return currentData;
  }

  currentData.workbooks[workbook.sourceType] = workbook;
  return currentData;
}

function getData() {
  return currentData;
}

function resetData() {
  currentData = createEmptyState();
  return currentData;
}

module.exports = {
  resetData,
  setWorkbook,
  getData
};
