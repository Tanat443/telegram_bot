const SHEET_NAME = "Leads";
const WEBHOOK_SECRET = "PASTE_THE_SAME_SECRET_AS_IN_VERCEL";
const SPREADSHEET_ID = "1SCy-ACDsIvTGt77SyU5lzB3EIhFpQdpV12wOowdcSTk";

const HEADERS = [
  "Дата",
  "Аты-жөні",
  "WhatsApp",
  "Қызметі",
  "Ай сайынғы табысы",
  "Жинағы",
  "Инвестиция тәжірибесі",
  "Кедергілер",
  "Басқа себеп",
  "Қаласы",
  "Источник",
  "Lead ID"
];

function doPost(event) {
  try {
    if (!event || !event.postData || !event.postData.contents) {
      return jsonResponse({ ok: false, error: "Request body is empty" });
    }

    const data = JSON.parse(event.postData.contents);
    if (!WEBHOOK_SECRET || data.secret !== WEBHOOK_SECRET) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getLeadsSheet();
      sheet.appendRow([
        data.submittedAt ? new Date(data.submittedAt) : new Date(),
        data.name || "",
        data.contact || "",
        data.occupation || "",
        data.income || "",
        data.savings || "",
        data.experience || "",
        Array.isArray(data.barriers) ? data.barriers.join("; ") : (data.barriers || ""),
        data.barrierOther || "",
        data.city || "",
        data.source || "lesson",
        data.leadId || ""
      ]);
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: String(error && error.message || error) });
  }
}

function setupSheet() {
  const sheet = getLeadsSheet();
  SpreadsheetApp.flush();
  console.log("Лист готов: " + sheet.getName());
}

function getLeadsSheet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  sheet.setFrozenRows(1);
  return sheet;
}

function doGet() {
  return jsonResponse({ ok: true, service: "lesson-leads-webhook" });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
