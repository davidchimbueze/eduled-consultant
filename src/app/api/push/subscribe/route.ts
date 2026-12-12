import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

interface SubscribePayload {
  endpoint?: string;
  keys?: {
    p256dh?: string;
    auth?: string;
  };
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as SubscribePayload;
    const endpoint = body.endpoint?.trim() ?? "";
    const p256dh = body.keys?.p256dh?.trim() ?? "";
    const auth = body.keys?.auth?.trim() ?? "";

    if (!endpoint || !p256dh || !auth) {
      return NextResponse.json(
        { error: "Invalid push subscription payload." },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get("user-agent")?.slice(0, 300) ?? "";
    const sql = getSql();

    await sql`
      INSERT INTO admin_push_subscriptions (admin_user_id, endpoint, p256dh, auth, user_agent)
      VALUES (${session.sub}, ${endpoint}, ${p256dh}, ${auth}, ${userAgent})
      ON CONFLICT (endpoint)
      DO UPDATE SET
        admin_user_id = EXCLUDED.admin_user_id,
        p256dh = EXCLUDED.p256dh,
        auth = EXCLUDED.auth,
        user_agent = EXCLUDED.user_agent
    `;

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("Push subscribe error:", err);
    return NextResponse.json(
      { error: "Unable to save push subscription." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { endpoint?: string };
    const endpoint = body.endpoint?.trim() ?? "";
    if (!endpoint) {
      return NextResponse.json(
        { error: "Endpoint is required." },
        { status: 400 }
      );
    }

    const sql = getSql();
    await sql`
      DELETE FROM admin_push_subscriptions
      WHERE endpoint = ${endpoint} AND admin_user_id = ${session.sub}
    `;

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Push unsubscribe error:", err);
    return NextResponse.json(
      { error: "Unable to remove push subscription." },
      { status: 500 }
    );
  }
}
