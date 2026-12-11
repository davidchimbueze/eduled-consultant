import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  AdminDashboard,
  type BookingRecord,
} from "@/components/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

async function AdminPortalContent() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/signin");
  }

  const sql = getSql();
  const rows = await sql`
    SELECT id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
    FROM session_bookings
    ORDER BY created_at DESC
    LIMIT 200
  `;

  const initialBookings: BookingRecord[] = rows.map((row) => ({
    id: Number(row.id),
    reference_id: String(row.reference_id),
    school_name: String(row.school_name),
    leader_name: String(row.leader_name),
    phone: String(row.phone),
    focus_pillar: String(row.focus_pillar),
    status: String(row.status),
    notes: String(row.notes ?? ""),
    created_at: new Date(row.created_at as string | Date).toISOString(),
    updated_at: new Date(row.updated_at as string | Date).toISOString(),
  }));

  return (
    <AdminDashboard
      initialBookings={initialBookings}
      adminUser={{ name: session.name, email: session.email }}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FBF9F5] font-sans text-sm text-[#475569]">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminPortalContent />
    </Suspense>
  );
}
