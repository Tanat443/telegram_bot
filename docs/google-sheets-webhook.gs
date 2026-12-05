const SHEET_NAME = "Leads";
const WEBHOOK_SECRET = "PASTE_THE_SAME_SECRET_AS_IN_VERCEL";

function doPost(event) {
  try {
    const data = JSON.parse(event.postData.contents || "{}");
    if (!WEBHOOK_SECRET || data.secret !== WEBHOOK_SECRET) {
      return jsonResponse({ ok: false, error: "Unauthorized" });
    }

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Дата",
        "Имя",
        "WhatsApp",
        "Опыт",
        "Цель",
        "Источник",
        "Lead ID"
      ]);
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.submittedAt ? new Date(data.submittedAt) : new Date(),
      data.name || "",
      data.contact || "",
      data.experience || "",
      data.goal || "",
      data.source || "lesson",
      data.leadId || ""
    ]);
    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse({ ok: false, error: String(error && error.message || error) });
  }
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
