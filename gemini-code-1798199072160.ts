import { google } from "googleapis";

export interface FormRow {
  date: string;
  name: string;
  email: string;
  choice: string;
  message: string;
  aiSummary: string;
}

function getSheetsClient() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  const sheetId = process.env.GOOGLE_SHEET_ID;

  if (!clientEmail || !rawKey || !sheetId) {
    throw new Error("Missing Google Sheets environment variables.");
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: rawKey.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return { sheets: google.sheets({ version: "v4", auth }), sheetId };
}

export async function appendFormRow(row: FormRow) {
  const { sheets, sheetId } = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: "Sheet1!A:F",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
        row.date,
        row.name,
        row.email,
        row.choice,
        row.message,
        row.aiSummary,
      ]],
    },
  });
}

export async function getFormRows(): Promise<FormRow[]> {
  const { sheets, sheetId } = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: "Sheet1!A2:F",
  });

  const rows = res.data.values ?? [];
  return rows.map((r) => ({
    date: r[0] ?? "",
    name: r[1] ?? "",
    email: r[2] ?? "",
    choice: r[3] ?? "",
    message: r[4] ?? "",
    aiSummary: r[5] ?? "",
  }));
}