"use client";

import { useEffect, useState } from "react";

type PushState =
  | "checking"
  | "unsupported"
  | "denied"
  | "unsubscribed"
  | "subscribed";

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return buffer;
}

export function PushNotificationBanner() {
  const [pushState, setPushState] = useState<PushState>("checking");
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function initPushState() {
      if (
        typeof window === "undefined" ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        if (active) setPushState("unsupported");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        if (Notification.permission === "denied") {
          if (active) setPushState("denied");
          return;
        }
        const existing = await registration.pushManager.getSubscription();
        if (active) {
          setPushState(existing ? "subscribed" : "unsubscribed");
        }
      } catch {
        if (active) setPushState("unsupported");
      }
    }

    initPushState();
    return () => {
      active = false;
    };
  }, []);

  const handleEnablePush = async () => {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!publicKey) {
      setStatusMessage("VAPID public key is not configured.");
      return;
    }

    setBusy(true);
    setStatusMessage(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushState(permission === "denied" ? "denied" : "unsubscribed");
        setStatusMessage(
          permission === "denied"
            ? "Notifications were blocked in browser settings."
            : "Notification permission was dismissed."
        );
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const subJson = subscription.toJSON();
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: subJson.endpoint,
          keys: subJson.keys,
        }),
      });

      if (!res.ok) {
        setStatusMessage("Could not save subscription. Please try again.");
        return;
      }

      setPushState("subscribed");
      setStatusMessage("Push alerts enabled on this device.");
    } catch {
      setStatusMessage("Unable to enable push notifications on this device.");
    } finally {
      setBusy(false);
    }
  };

  const handleDisablePush = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setPushState("unsubscribed");
      setStatusMessage("Push alerts disabled on this device.");
    } catch {
      setStatusMessage("Unable to disable push notifications.");
    } finally {
      setBusy(false);
    }
  };

  const handleTestPush = async () => {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/push/test", { method: "POST" });
      if (res.ok) {
        setStatusMessage("Test notification sent!");
      } else {
        setStatusMessage("Failed to send test notification.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (pushState === "checking") return null;

  return (
    <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E0D5] bg-white px-5 py-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              pushState === "subscribed"
                ? "bg-emerald-600"
                : pushState === "denied"
                  ? "bg-red-500"
                  : "bg-[#92400E]"
            }`}
          />
          <p className="font-sans text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            {pushState === "subscribed"
              ? "Push Alerts Active on This Device"
              : pushState === "denied"
                ? "Push Alerts Blocked"
                : pushState === "unsupported"
                  ? "Install PWA for Mobile Push"
                  : "Instant Booking Push Alerts"}
          </p>
        </div>

        <p className="font-sans text-xs text-[#475569]">
          {pushState === "subscribed"
            ? "You will receive an instant notification when a school submits a strategy session request."
            : pushState === "denied"
              ? "Allow notifications for this site in your browser settings to receive new booking alerts."
              : pushState === "unsupported"
                ? "On iPhone/iPad, tap Share → Add to Home Screen, then open the installed app to enable push notifications."
                : "Enable push notifications on your phone or desktop so you don't have to watch the dashboard."}
        </p>

        {statusMessage && (
          <p className="font-sans text-xs font-medium text-[#92400E]">
            {statusMessage}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {pushState === "unsubscribed" && (
          <button
            type="button"
            disabled={busy}
            onClick={handleEnablePush}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#0F172A] px-4 font-sans text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60 cursor-pointer"
          >
            {busy ? "Enabling..." : "Enable Push Alerts"}
          </button>
        )}

        {pushState === "subscribed" && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleTestPush}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-3.5 font-sans text-xs font-semibold text-[#0F172A] hover:border-[#0F172A] disabled:opacity-60 cursor-pointer"
            >
              Send Test Push
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleDisablePush}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#F3EFE6] px-3.5 font-sans text-xs font-semibold text-[#334155] hover:bg-[#EDE8DC] disabled:opacity-60 cursor-pointer"
            >
              Disable
            </button>
          </>
        )}
      </div>
    </section>
  );
}
