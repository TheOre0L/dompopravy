import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminPanelKey, isAdminConfigured } from "@/lib/admin-auth";
import AdminDashboard from "./AdminDashboard";

export const metadata: Metadata = {
  title: "Управление заявками — Дом по праву",
  robots: { index: false, follow: false },
};

export default async function AdminPage({ params }: { params: Promise<{ accessKey: string }> }) {
  const { accessKey } = await params;
  if (!isAdminConfigured() || accessKey !== adminPanelKey) notFound();
  return <AdminDashboard />;
}

