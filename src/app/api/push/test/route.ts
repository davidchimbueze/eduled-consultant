import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { sendPushToSubscriptions } from "@/lib/push";

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, endpoint, p256dh, auth
      FROM admin_push_subscriptions
      WHERE admin_user_id = ${session.sub}
    `;

    const subscriptions = rows.map((r) => ({
      id: Number(r.id),
      endpoint: String(r.endpoint),
      p256dh: String(r.p256dh),
      auth: String(r.auth),
    }));

    const result = await sendPushToSubscriptions(subscriptions, {
      title: "Eduled Push Alerts Active",
      body: "You will receive instant notifications here whenever a school books a strategy session.",
      url: "/admin",
      tag: "eduled-test-push",
    });

    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (err) {
    console.error("Test push error:", err);
    return NextResponse.json(
      { error: "Unable to send test notification." },
      { status: 500 }
    );
  }
}
