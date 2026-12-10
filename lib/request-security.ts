import type { NextRequest } from "next/server";

function firstHeaderValue(value: string | null) {
  return value?.split(",", 1)[0]?.trim() || null;
}

function normalizeOrigin(value: string | null) {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function isSameOriginRequest(request: NextRequest) {
  const origin = normalizeOrigin(request.headers.get("origin"));
  if (!origin) return !request.headers.has("origin");

  const allowedOrigins = new Set([request.nextUrl.origin]);
  for (const configuredOrigin of process.env.PUBLIC_APP_ORIGIN?.split(",") ?? []) {
    const normalized = normalizeOrigin(configuredOrigin.trim());
    if (normalized) allowedOrigins.add(normalized);
  }

  const forwardedHost = firstHeaderValue(request.headers.get("x-forwarded-host"));
  const requestHost = firstHeaderValue(request.headers.get("host"));
  const forwardedPort = firstHeaderValue(request.headers.get("x-forwarded-port"));
  const forwardedProtocol = firstHeaderValue(request.headers.get("x-forwarded-proto"))
    ?.replace(/:$/, "")
    .toLowerCase();
  const requestProtocol = request.nextUrl.protocol.replace(/:$/, "").toLowerCase();
  const protocol = forwardedProtocol || requestProtocol;

  if (protocol !== "http" && protocol !== "https") return allowedOrigins.has(origin);

  for (const host of new Set([forwardedHost, requestHost])) {
    if (!host) continue;
    let forwardedOrigin: string | null = null;
    try {
      const url = new URL(`${protocol}://${host}`);
      if (!url.port && forwardedPort && /^\d{1,5}$/u.test(forwardedPort)) {
        url.port = forwardedPort;
      }
      forwardedOrigin = normalizeOrigin(url.origin);
    } catch {
      forwardedOrigin = null;
    }
    if (forwardedOrigin) allowedOrigins.add(forwardedOrigin);
  }

  return allowedOrigins.has(origin);
}
