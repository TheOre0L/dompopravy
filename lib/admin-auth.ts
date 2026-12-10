import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const cookieName = "dom_po_pravu_admin";
const sessionLifetime = 60 * 60 * 8;

export const adminPanelKey = process.env.ADMIN_PANEL_KEY?.trim() ?? "";
export const adminCookieName = cookieName;
export const adminSessionLifetime = sessionLifetime;

export function isAdminConfigured() {
  return Boolean(
    process.env.ADMIN_LOGIN?.trim()
    && process.env.ADMIN_PASSWORD
    && process.env.ADMIN_SESSION_SECRET
    && adminPanelKey.length >= 24,
  );
}

function safeEqual(first: string, second: string) {
  const firstBuffer = Buffer.from(first);
  const secondBuffer = Buffer.from(second);
  return firstBuffer.length === secondBuffer.length && timingSafeEqual(firstBuffer, secondBuffer);
}

export function checkAdminCredentials(loginValue: unknown, passwordValue: unknown) {
  if (!isAdminConfigured() || typeof loginValue !== "string" || typeof passwordValue !== "string") return false;
  const expectedLogin = process.env.ADMIN_LOGIN!.trim().toLowerCase();
  return safeEqual(loginValue.trim().toLowerCase(), expectedLogin)
    && safeEqual(passwordValue, process.env.ADMIN_PASSWORD!);
}

function signatureFor(payload: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET!).update(payload).digest("base64url");
}

export function createAdminSession(login: string) {
  const payload = Buffer.from(JSON.stringify({ login, exp: Math.floor(Date.now() / 1000) + sessionLifetime }))
    .toString("base64url");
  return `${payload}.${signatureFor(payload)}`;
}

export function isAdminSessionValid(request: NextRequest) {
  if (!isAdminConfigured()) return false;
  const token = request.cookies.get(cookieName)?.value;
  if (!token) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return false;

  const expectedSignature = Buffer.from(signatureFor(payload), "base64url");
  const providedSignature = Buffer.from(signature, "base64url");
  if (expectedSignature.length !== providedSignature.length || !timingSafeEqual(expectedSignature, providedSignature)) return false;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      login?: unknown;
      exp?: unknown;
    };
    return typeof session.login === "string"
      && safeEqual(session.login, process.env.ADMIN_LOGIN!.trim().toLowerCase())
      && typeof session.exp === "number"
      && session.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

