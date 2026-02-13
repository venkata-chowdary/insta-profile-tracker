import type { NextRequest } from "next/server";

function normalizeIp(ip: string): string {
  if (!ip) return "";
  const trimmed = ip.trim();
  if (trimmed.startsWith("::ffff:")) return trimmed.replace("::ffff:", "");
  return trimmed;
}

export function getClientIp(request: NextRequest): string {
  const headers = request.headers;
  const xForwardedFor = headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const first = xForwardedFor.split(",")[0];
    return normalizeIp(first);
  }

  const xRealIp = headers.get("x-real-ip");
  if (xRealIp) return normalizeIp(xRealIp);

  const cfConnectingIp = headers.get("cf-connecting-ip");
  if (cfConnectingIp) return normalizeIp(cfConnectingIp);

  const forwarded = headers.get("forwarded");
  if (forwarded) {
    const match = forwarded.match(/for=([^;]+)/i);
    if (match) return normalizeIp(match[1]);
  }

  return "";
}
