import { NextRequest, NextResponse } from "next/server";
import { appendRow } from "@/lib/googleSheets";
import { getClientIp } from "@/lib/ip";

export const runtime = "nodejs";

type CollectBody = {
  userAgent?: string;
  platform?: string;
  screen?: string;
  timezone?: string;
  language?: string;
  referrer?: string;
  sessionId?: string;
};

function safeString(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.slice(0, 500);
}

export async function POST(request: NextRequest) {
  let body: CollectBody;
  try {
    body = (await request.json()) as CollectBody;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const ip = getClientIp(request);
  const timestamp = new Date().toISOString();

  const row = [
    timestamp,
    ip,
    safeString(body.userAgent),
    safeString(body.platform),
    safeString(body.screen),
    safeString(body.timezone),
    safeString(body.language),
    safeString(body.referrer),
    safeString(body.sessionId)
  ];

  // Log collected data for debugging. Avoid logging secrets.
  try {
    console.info("/api/collect received:", {
      timestamp,
      ip,
      body: {
        userAgent: safeString(body.userAgent),
        platform: safeString(body.platform),
        screen: safeString(body.screen),
        timezone: safeString(body.timezone),
        language: safeString(body.language),
        referrer: safeString(body.referrer),
        sessionId: safeString(body.sessionId)
      },
      row
    });
  } catch (logErr) {
    console.error("Failed to log /api/collect payload:", logErr);
  }

  try {
    await appendRow(row);
  } catch (error) {
    // Log the error server-side for debugging (do not expose details to client).
    // This will help identify why the append failed (missing creds, permission, etc.).
    console.error("appendRow failed:", error);
    return NextResponse.json({ ok: false, error: "sheet_write_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
