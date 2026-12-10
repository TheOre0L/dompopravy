import type { NextRequest } from "next/server";

function normalizedOrigin(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Rejects cross-site form/API requests. PUBLIC_APP_ORIGIN may contain a comma-separated allowlist. */
export function isSameOriginRequest(request: NextRequest) {
  const requestOrigin = request.headers.get("origin");
  if (!requestOrigin) return false;

  const normalizedRequestOrigin = normalizedOrigin(requestOrigin);
  if (!normalizedRequestOrigin) return false;

  const configuredOrigins = process.env.PUBLIC_APP_ORIGIN
    ?.split(",")
    .map((origin) => normalizedOrigin(origin.trim()))
    .filter((origin): origin is string => origin !== null);

  const currentOrigin = normalizedOrigin(request.nextUrl.origin);
  const allowedOrigins = new Set([
    ...(configuredOrigins ?? []),
    ...(currentOrigin ? [currentOrigin] : []),
  ]);

  return allowedOrigins.has(normalizedRequestOrigin);
}
