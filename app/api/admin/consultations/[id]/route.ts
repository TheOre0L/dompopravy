import { NextRequest, NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { consultationStatuses, deleteConsultationRequest, updateConsultationStatus } from "@/lib/consultations";

export const runtime = "nodejs";

function originIsAllowed(request: NextRequest) {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin;
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!originIsAllowed(request)) {
    return NextResponse.json({ error: "Не удалось обновить заявку." }, { status: 403 });
  }
  if (!isAdminSessionValid(request)) {
    return NextResponse.json({ error: "Требуется вход в админку." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Укажите новый статус." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Укажите новый статус." }, { status: 400 });
  }

  const { status } = body as Record<string, unknown>;
  if (typeof status !== "string" || !consultationStatuses.includes(status as (typeof consultationStatuses)[number])) {
    return NextResponse.json({ error: "Выбран неизвестный статус." }, { status: 400 });
  }

  const { id } = await context.params;
  try {
    const consultation = await updateConsultationStatus(id, status as (typeof consultationStatuses)[number]);
    if (!consultation) return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
    return NextResponse.json({ consultation }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось обновить статус." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!originIsAllowed(request)) {
    return NextResponse.json({ error: "Не удалось удалить заявку." }, { status: 403 });
  }
  if (!isAdminSessionValid(request)) {
    return NextResponse.json({ error: "Требуется вход в админку." }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const deleted = await deleteConsultationRequest(id);
    if (!deleted) return NextResponse.json({ error: "Заявка не найдена." }, { status: 404 });
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось удалить заявку." }, { status: 500 });
  }
}

