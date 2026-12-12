import { sendNotification, setVapidDetails } from "web-push";
import { getSql } from "./db";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

interface StoredSubscription {
  id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
}

function configureWebPush(): boolean {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject =
    process.env.VAPID_SUBJECT || "mailto:inquiries@eduledconsultant.org";

  if (!publicKey || !privateKey) {
    return false;
  }

  setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export async function sendPushToSubscriptions(
  subscriptions: StoredSubscription[],
  payload: PushPayload
): Promise<{ sent: number; removed: number }> {
  if (subscriptions.length === 0 || !configureWebPush()) {
    return { sent: 0, removed: 0 };
  }

  const sql = getSql();
  const bodyStr = JSON.stringify(payload);
  let sent = 0;
  const expiredIds: number[] = [];

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          bodyStr
        );
        sent++;
      } catch (err: unknown) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          expiredIds.push(sub.id);
        } else {
          console.error("Web push delivery error:", err);
        }
      }
    })
  );

  if (expiredIds.length > 0) {
    await sql`
      DELETE FROM admin_push_subscriptions WHERE id = ANY(${expiredIds})
    `;
  }

  return { sent, removed: expiredIds.length };
}

export async function sendBookingPushNotifications(booking: {
  referenceId: string;
  schoolName: string;
  leaderName: string;
  phone: string;
}): Promise<void> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, endpoint, p256dh, auth
    FROM admin_push_subscriptions
  `;

  const subscriptions: StoredSubscription[] = rows.map((r) => ({
    id: Number(r.id),
    endpoint: String(r.endpoint),
    p256dh: String(r.p256dh),
    auth: String(r.auth),
  }));

  await sendPushToSubscriptions(subscriptions, {
    title: `New Booking: ${booking.schoolName}`,
    body: `${booking.leaderName} • ${booking.phone} (${booking.referenceId})`,
    url: "/admin",
    tag: `booking-${booking.referenceId}`,
  });
}
