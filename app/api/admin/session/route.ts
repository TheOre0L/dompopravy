import { NextRequest, NextResponse } from "next/server";
import {
  adminCookieName,
  adminSessionLifetime,
  checkAdminCredentials,
  createAdminSession,
  isAdminConfigured,
  isAdminSessionValid,
} from "@/lib/admin-auth";

export const runtime = "nodejs";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function originIsAllowed(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function isRateLimited(request: NextRequest) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const now = Date.now();
  const record = loginAttempts.get(address);
  if (!record || record.resetAt <= now) {
    loginAttempts.set(address, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  record.count += 1;
  return record.count > 6;
}

function applySessionCookie(response: NextResponse, token: string) {
  response.cookies.set(adminCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: adminSessionLifetime,
  });
}

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { configured: isAdminConfigured(), authenticated: isAdminSessionValid(request) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  if (!originIsAllowed(request)) {
    return NextResponse.json({ error: "Не удалось выполнить вход." }, { status: 403 });
  }
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "Админка не настроена на сервере." }, { status: 503 });
  }
  if (isRateLimited(request)) {
    return NextResponse.json({ error: "Слишком много попыток. Повторите позже." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Введите логин и пароль." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Введите логин и пароль." }, { status: 400 });
  }
  const { login, password } = body as Record<string, unknown>;
  if (!checkAdminCredentials(login, password)) {
    return NextResponse.json({ error: "Неверный логин или пароль." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  applySessionCookie(response, createAdminSession(process.env.ADMIN_LOGIN!.trim().toLowerCase()));
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(adminCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}

