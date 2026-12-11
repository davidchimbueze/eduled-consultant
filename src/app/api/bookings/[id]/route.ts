import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

const ALLOWED_STATUSES = new Set([
  "new",
  "contacted",
  "scheduled",
  "completed",
  "archived",
]);

interface PatchPayload {
  status?: string;
  notes?: string;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
  }

  try {
    const body = (await request.json()) as PatchPayload;
    const status = body.status?.trim();
    const notes = typeof body.notes === "string" ? body.notes.trim() : undefined;

    if (status !== undefined && !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const sql = getSql();
    let updated;
    if (status !== undefined && notes !== undefined) {
      updated = await sql`
        UPDATE session_bookings
        SET status = ${status}, notes = ${notes}, updated_at = NOW()
        WHERE id = ${bookingId}
        RETURNING id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
      `;
    } else if (status !== undefined) {
      updated = await sql`
        UPDATE session_bookings
        SET status = ${status}, updated_at = NOW()
        WHERE id = ${bookingId}
        RETURNING id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
      `;
    } else if (notes !== undefined) {
      updated = await sql`
        UPDATE session_bookings
        SET notes = ${notes}, updated_at = NOW()
        WHERE id = ${bookingId}
        RETURNING id, reference_id, school_name, leader_name, phone, focus_pillar, status, notes, created_at, updated_at
      `;
    } else {
      return NextResponse.json(
        { error: "No fields provided to update." },
        { status: 400 }
      );
    }

    if (updated.length === 0) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    return NextResponse.json({ booking: updated[0] }, { status: 200 });
  } catch (err) {
    console.error("Update booking error:", err);
    return NextResponse.json(
      { error: "Unable to update booking." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return NextResponse.json({ error: "Invalid booking ID." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const deleted = await sql`
      DELETE FROM session_bookings WHERE id = ${bookingId} RETURNING id
    `;
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id: bookingId }, { status: 200 });
  } catch (err) {
    console.error("Delete booking error:", err);
    return NextResponse.json(
      { error: "Unable to delete booking." },
      { status: 500 }
    );
  }
}
