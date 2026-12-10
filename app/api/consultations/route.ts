import { NextRequest, NextResponse } from "next/server";
import { isAdminConfigured } from "@/lib/admin-auth";
import { createConsultationRequest } from "@/lib/consultations";

export const runtime = "nodejs";

const submissions = new Map<string, { count: number; resetAt: number }>();

function originIsAllowed(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

function hasTooManySubmissions(request: NextRequest) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  const now = Date.now();
  const record = submissions.get(address);
  if (!record || record.resetAt <= now) {
    submissions.set(address, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  record.count += 1;
  return record.count > 4;
}

export async function POST(request: NextRequest) {
  if (!originIsAllowed(request)) {
    return NextResponse.json({ error: "Не удалось отправить заявку." }, { status: 403 });
  }
  if (!isAdminConfigured()) {
    return NextResponse.json({ error: "Приём заявок пока не настроен." }, { status: 503 });
  }
  if (hasTooManySubmissions(request)) {
    return NextResponse.json({ error: "Попробуйте отправить заявку немного позже." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Проверьте заполненные поля." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Проверьте заполненные поля." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const phone = typeof data.phone === "string" ? data.phone.trim() : "";
  const validEmail = email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email);
  const phoneDigits = phone.replace(/\D/g, "");
  const validPhone = !phone || (phoneDigits.length >= 10 && phoneDigits.length <= 15);

  if (name.length < 2 || name.length > 100 || !validEmail || !validPhone || data.consent !== true) {
    return NextResponse.json({ error: "Укажите имя, корректный email, при желании телефон, и подтвердите согласие." }, { status: 400 });
  }

  try {
    const result = await createConsultationRequest(name, email, phone);
    if (result.duplicate) {
      return NextResponse.json({ error: "С этой электронной почты заявка уже отправлена." }, { status: 409 });
    }
    return NextResponse.json({ success: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось сохранить заявку. Попробуйте ещё раз позже." }, { status: 500 });
  }
}

