import { google } from "googleapis";

let cachedAuth: InstanceType<typeof google.auth.JWT> | null = null;

function getAuth() {
  if (cachedAuth) return cachedAuth;

  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_SHEETS_PRIVATE_KEY;

  if (!clientEmail || !privateKeyRaw) {
    throw new Error("Missing Google Sheets service account credentials.");
  }

  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");
  const scopes = ["https://www.googleapis.com/auth/spreadsheets"];

  cachedAuth = new google.auth.JWT(clientEmail, undefined, privateKey, scopes);
  return cachedAuth;
}

export async function appendRow(values: string[]) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || "Sheet1";

  // Log presence of critical env vars for debugging (don't print secrets).
  try {
    console.info("Google Sheets config:", {
      hasSpreadsheetId: Boolean(spreadsheetId),
      spreadsheetIdPreview: spreadsheetId ? `${spreadsheetId.slice(0, 6)}...${spreadsheetId.slice(-4)}` : null,
      hasClientEmail: Boolean(process.env.GOOGLE_SHEETS_CLIENT_EMAIL)
    });
  } catch (e) {
    /* ignore logging errors */
  }

  if (!spreadsheetId) {
    throw new Error("Missing GOOGLE_SHEETS_SPREADSHEET_ID.");
  }

  const auth = getAuth();
  const sheets = google.sheets({ version: "v4", auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A1`,
    valueInputOption: "RAW",
    requestBody: {
      values: [values]
    }
  });
}
