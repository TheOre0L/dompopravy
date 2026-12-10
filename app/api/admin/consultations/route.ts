import { NextRequest, NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { getConsultationRequests } from "@/lib/consultations";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!isAdminSessionValid(request)) {
    return NextResponse.json({ error: "Требуется вход в админку." }, { status: 401 });
  }

  try {
    const requests = await getConsultationRequests();
    return NextResponse.json({ requests }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Не удалось загрузить заявки." }, { status: 500 });
  }
}

