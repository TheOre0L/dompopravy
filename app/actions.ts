"use server";

import { redirect } from "next/navigation";
import { adminPanelKey, isAdminConfigured } from "@/lib/admin-auth";

export async function revealAdminPanel() {
  if (!isAdminConfigured()) redirect("/");
  redirect(`/admin/${adminPanelKey}`);
}
