"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PushNotificationBanner } from "./PushNotificationBanner";

export interface BookingRecord {
  id: number;
  reference_id: string;
  school_name: string;
  leader_name: string;
  phone: string;
  focus_pillar: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface AdminDashboardProps {
  initialBookings: BookingRecord[];
  adminUser: {
    name: string;
    email: string;
  };
}

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
] as const;

const STATUS_BADGE_STYLES: Record<string, string> = {
  new: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-blue-50 text-blue-800 border-blue-200",
  scheduled: "bg-indigo-50 text-indigo-800 border-indigo-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-NG", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboard({
  initialBookings,
  adminUser,
}: AdminDashboardProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editingNoteBooking, setEditingNoteBooking] =
    useState<BookingRecord | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.school_name.toLowerCase().includes(q) ||
        b.leader_name.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.reference_id.toLowerCase().includes(q) ||
        b.focus_pillar.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    let newCount = 0;
    let activeCount = 0;
    let completedCount = 0;
    for (const b of bookings) {
      if (b.status === "new") newCount++;
      else if (b.status === "contacted" || b.status === "scheduled")
        activeCount++;
      else if (b.status === "completed") completedCount++;
    }
    return {
      total: bookings.length,
      newCount,
      activeCount,
      completedCount,
    };
  }, [bookings]);

  const refreshBookings = async () => {
    setRefreshing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/signin");
        return;
      }
      const data = await res.json();
      if (res.ok && Array.isArray(data.bookings)) {
        setBookings(data.bookings);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (id: number, nextStatus: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings((prev) =>
          prev.map((item) => (item.id === id ? data.booking : item))
        );
        setFeedback(`Updated status for ${data.booking.reference_id}.`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNote = async () => {
    if (!editingNoteBooking) return;
    const id = editingNoteBooking.id;
    setBusyId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: noteDraft }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings((prev) =>
          prev.map((item) => (item.id === id ? data.booking : item))
        );
        setEditingNoteBooking(null);
        setFeedback(`Saved notes for ${data.booking.reference_id}.`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (booking: BookingRecord) => {
    setBusyId(booking.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((item) => item.id !== booking.id));
        setFeedback(`Removed booking ${booking.reference_id}.`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Reference ID",
      "School Name",
      "Leader & Designation",
      "Phone / WhatsApp",
      "Focus Pillar",
      "Status",
      "Notes",
      "Submitted At",
    ];
    const escapeCsv = (val: string) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const lines = [
      headers.map(escapeCsv).join(","),
      ...filteredBookings.map((b) =>
        [
          b.reference_id,
          b.school_name,
          b.leader_name,
          b.phone,
          b.focus_pillar,
          b.status,
          b.notes,
          b.created_at,
        ]
          .map(escapeCsv)
          .join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eduled-session-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/admin/signin");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#0F172A]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-[#FBF9F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-8 lg:px-14 py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F172A] font-sans text-sm font-bold text-white">
                EC
              </div>
              <div className="leading-tight">
                <p className="font-serif text-sm font-bold tracking-wide text-[#0F172A]">
                  EDULED CONSULTANT
                </p>
                <p className="font-sans text-[11px] font-medium text-[#92400E]">
                  Admin • Strategy Session Bookings
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:block text-right leading-tight">
              <p className="font-sans text-xs font-semibold text-[#0F172A]">
                {adminUser.name}
              </p>
              <p className="font-sans text-[11px] text-[#64748B]">
                {adminUser.email}
              </p>
            </div>

            <Link
              href="/"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-3.5 font-sans text-xs font-medium text-[#0F172A] hover:border-[#0F172A]"
            >
              View Site
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#0F172A] px-3.5 font-sans text-xs font-medium text-white hover:bg-[#1E293B] cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-8 lg:px-14 py-8 space-y-7">
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="inline-block rounded bg-[#F3EFE6] px-2.5 py-1 font-sans text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
              Advisory Pipeline
            </span>
            <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Session Booking Requests
            </h1>
            <p className="mt-1 font-sans text-sm text-[#475569]">
              Track, qualify, and manage school consultations submitted from the
              Eduled Consultant portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={refreshBookings}
              disabled={refreshing}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 font-sans text-xs font-semibold text-[#0F172A] hover:border-[#0F172A] disabled:opacity-60 cursor-pointer"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredBookings.length === 0}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0F172A] px-4 font-sans text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-50 cursor-pointer"
            >
              Export CSV
            </button>
          </div>
        </div>

        {/* Push Notification Controls */}
        <PushNotificationBanner />

        {/* Summary Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#E5E0D5] bg-white p-5">
            <p className="font-sans text-xs font-medium text-[#64748B]">
              Total Bookings
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {counts.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E0D5] bg-white p-5">
            <p className="font-sans text-xs font-medium text-[#64748B]">
              New Requests
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#92400E]">
              {counts.newCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E0D5] bg-white p-5">
            <p className="font-sans text-xs font-medium text-[#64748B]">
              Contacted / Scheduled
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {counts.activeCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#E5E0D5] bg-white p-5">
            <p className="font-sans text-xs font-medium text-[#64748B]">
              Completed
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-emerald-700">
              {counts.completedCount}
            </p>
          </div>
        </section>

        {/* Filters & Search */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-xl border border-[#E5E0D5] bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            {[{ value: "all", label: "All" }, ...STATUS_OPTIONS].map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`rounded-lg px-3.5 py-1.5 font-sans text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0F172A] text-white"
                      : "bg-[#F3EFE6] text-[#334155] hover:bg-[#EDE8DC]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="w-full lg:w-80">
            <label htmlFor="booking-search" className="sr-only">
              Search bookings
            </label>
            <input
              id="booking-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search school, leader, phone, or ref ID..."
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-sans text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {feedback && (
          <div className="rounded-lg border border-[#E5E0D5] bg-[#F3EFE6] px-4 py-2.5 font-sans text-xs font-medium text-[#0F172A]">
            {feedback}
          </div>
        )}

        {/* Bookings List / Table */}
        {filteredBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-12 text-center">
            <p className="font-serif text-lg font-bold text-[#0F172A]">
              No booking requests found
            </p>
            <p className="mt-1 font-sans text-sm text-[#64748B]">
              {bookings.length === 0
                ? "When school leaders submit the Strategy Session form on the homepage, their requests will appear here."
                : "Try adjusting your search query or status filter."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-hidden rounded-xl border border-[#E5E0D5] bg-white">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F8F6F0] font-sans text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="px-5 py-3.5">Ref &amp; Date</th>
                    <th className="px-5 py-3.5">School &amp; Leader</th>
                    <th className="px-5 py-3.5">WhatsApp / Phone</th>
                    <th className="px-5 py-3.5">Focus Pillar</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E0D5] font-sans text-sm">
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-[#FBF9F5]/70 transition-colors align-top"
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="font-mono text-xs font-bold text-[#0F172A]">
                          {booking.reference_id}
                        </p>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {formatDate(booking.created_at)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#0F172A]">
                          {booking.school_name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {booking.leader_name}
                        </p>
                        {booking.notes && (
                          <p className="mt-1.5 rounded bg-[#F8F6F0] px-2.5 py-1 text-xs text-[#334155]">
                            Note: {booking.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <a
                          href={`tel:${booking.phone}`}
                          className="text-sm font-medium text-[#0F172A] hover:underline"
                        >
                          {booking.phone}
                        </a>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-block rounded bg-[#F3EFE6] px-2.5 py-1 text-xs font-medium text-[#92400E]">
                          {booking.focus_pillar}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${booking.school_name}`}
                          value={booking.status}
                          disabled={busyId === booking.id}
                          onChange={(e) =>
                            handleStatusChange(booking.id, e.target.value)
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer ${
                            STATUS_BADGE_STYLES[booking.status] ??
                            STATUS_BADGE_STYLES.new
                          }`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteBooking(booking);
                            setNoteDraft(booking.notes ?? "");
                          }}
                          className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#334155] hover:border-[#0F172A] hover:text-[#0F172A] cursor-pointer"
                        >
                          {booking.notes ? "Edit Note" : "Add Note"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === booking.id}
                          onClick={() => handleDelete(booking)}
                          className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-xl border border-[#E5E0D5] bg-white p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#92400E]">
                        {booking.reference_id}
                      </p>
                      <h3 className="mt-0.5 font-serif text-lg font-bold text-[#0F172A]">
                        {booking.school_name}
                      </h3>
                      <p className="font-sans text-xs text-[#475569]">
                        {booking.leader_name}
                      </p>
                    </div>

                    <select
                      aria-label={`Status for ${booking.school_name}`}
                      value={booking.status}
                      disabled={busyId === booking.id}
                      onChange={(e) =>
                        handleStatusChange(booking.id, e.target.value)
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        STATUS_BADGE_STYLES[booking.status] ??
                        STATUS_BADGE_STYLES.new
                      }`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1 font-sans text-xs text-[#334155]">
                    <p>
                      <span className="font-semibold">Phone:</span>{" "}
                      <a href={`tel:${booking.phone}`} className="underline">
                        {booking.phone}
                      </a>
                    </p>
                    <p>
                      <span className="font-semibold">Focus:</span>{" "}
                      {booking.focus_pillar}
                    </p>
                    <p className="text-[#64748B]">
                      Submitted {formatDate(booking.created_at)}
                    </p>
                  </div>

                  {booking.notes && (
                    <p className="rounded-lg bg-[#F8F6F0] px-3 py-2 font-sans text-xs text-[#334155]">
                      Note: {booking.notes}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E0D5]">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteBooking(booking);
                        setNoteDraft(booking.notes ?? "");
                      }}
                      className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#334155] hover:border-[#0F172A] cursor-pointer"
                    >
                      {booking.notes ? "Edit Note" : "Add Note"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === booking.id}
                      onClick={() => handleDelete(booking)}
                      className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 font-sans text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Notes Modal */}
      {editingNoteBooking && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingNoteBooking(null);
          }}
        >
          <div className="w-full max-w-[460px] rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl space-y-4">
            <div>
              <p className="font-mono text-xs font-bold text-[#92400E]">
                {editingNoteBooking.reference_id}
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold text-[#0F172A]">
                Consultation Notes — {editingNoteBooking.school_name}
              </h2>
            </div>

            <textarea
              rows={4}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Record call summary, preferred facilitation dates, or follow-up items..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-sans text-sm text-[#0F172A] focus:border-[#0F172A] focus:bg-white focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingNoteBooking(null)}
                className="h-10 rounded-lg border border-[#CBD5E1] bg-white px-4 font-sans text-xs font-semibold text-[#334155] hover:border-[#0F172A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === editingNoteBooking.id}
                onClick={handleSaveNote}
                className="h-10 rounded-lg bg-[#0F172A] px-5 font-sans text-xs font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60 cursor-pointer"
              >
                {busyId === editingNoteBooking.id ? "Saving..." : "Save Note"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
