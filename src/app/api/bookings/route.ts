import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { sendBookingPushNotifications } from "@/lib/push";

interface BookingPayload {
  schoolName?: string;
  leaderName?: string;
  phone?: string;
  focusPillar?: string;
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = getSql();
    const statusFilter = request.nextUrl.searchParams.get("status")?.trim() ?? "";
    const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    const rows =
      statusFilter && statusFilter !== "all"
        ? query
          ? await sql`
              SELECT id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
              FROM session_bookings
              WHERE status = ${statusFilter}
                AND (
                  school_name ILIKE ${`%${query}%`}
                  OR leader_name ILIKE ${`%${query}%`}
                  OR reference_id ILIKE ${`%${query}%`}
                  OR phone ILIKE ${`%${query}%`}
                )
              ORDER BY created_at DESC
              LIMIT 200
            `
          : await sql`
              SELECT id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
              FROM session_bookings
              WHERE status = ${statusFilter}
              ORDER BY created_at DESC
              LIMIT 200
            `
        : query
          ? await sql`
              SELECT id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
              FROM session_bookings
              WHERE school_name ILIKE ${`%${query}%`}
                OR leader_name ILIKE ${`%${query}%`}
                OR reference_id ILIKE ${`%${query}%`}
                OR phone ILIKE ${`%${query}%`}
              ORDER BY created_at DESC
              LIMIT 200
            `
          : await sql`
              SELECT id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
              FROM session_bookings
              ORDER BY created_at DESC
              LIMIT 200
            `;

    return NextResponse.json({ bookings: rows }, { status: 200 });
  } catch (err) {
    console.error("Fetch bookings error:", err);
    return NextResponse.json(
      { error: "Unable to load session bookings." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as BookingPayload;
    const schoolName = body.schoolName?.trim() ?? "";
    const leaderName = body.leaderName?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const focusPillar =
      body.focusPillar?.trim() || "General Institutional Strategy";

    if (schoolName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your school name." },
        { status: 400 }
      );
    }
    if (leaderName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name and designation." },
        { status: 400 }
      );
    }
    if (phone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp or direct phone number." },
        { status: 400 }
      );
    }

    const referenceId = `EDU-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const sql = getSql();

    const inserted = await sql`
      INSERT INTO session_bookings (reference_id, school_name, leader_name, phone, focus_pillar)
      VALUES (${referenceId}, ${schoolName}, ${leaderName}, ${phone}, ${focusPillar})
      RETURNING id, reference_id, school_name, leader_name, phone, focus_pillar, status, created_at
    `;

    const row = inserted[0];

    try {
      await sendBookingPushNotifications({
        referenceId: String(row.reference_id),
        schoolName: String(row.school_name),
        leaderName: String(row.leader_name),
        phone: String(row.phone),
      });
    } catch (pushErr) {
      console.error("Booking push notification failed:", pushErr);
    }

    return NextResponse.json(
      {
        ok: true,
        referenceId: row.reference_id,
        booking: {
          id: row.id,
          referenceId: row.reference_id,
          schoolName: row.school_name,
          leaderName: row.leader_name,
          phone: row.phone,
          focusPillar: row.focus_pillar,
          status: row.status,
          submittedAt: row.created_at,
        },
        message:
          "Your strategy session request has been received. Awe Ebenezer Oluwatoba will reach out via WhatsApp or phone shortly.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create booking error:", err);
    return NextResponse.json(
      { error: "Unable to save booking request. Please try again." },
      { status: 500 }
    );
  }
}
