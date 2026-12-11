"use client";

import { FormEvent, useEffect, useState } from "react";

interface BookingModalProps {
  isOpen: boolean;
  focusPillar?: string;
  onClose: () => void;
}

interface BookingConfirmation {
  referenceId: string;
  message: string;
  schoolName: string;
}

export function BookingModal({
  isOpen,
  focusPillar,
  onClose,
}: BookingModalProps) {
  const [schoolName, setSchoolName] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setError(null);
    setConfirmation(null);
    setSchoolName("");
    setLeaderName("");
    setPhone("");
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolName,
          leaderName,
          phone,
          focusPillar,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to schedule session. Please try again.");
      } else {
        setConfirmation({
          referenceId: data.referenceId,
          message: data.message,
          schoolName: data.booking?.schoolName ?? schoolName,
        });
      }
    } catch {
      setError("Network error while submitting your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="relative w-full max-w-[520px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-9 shadow-2xl border border-[#E5E0D5]">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close booking modal"
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {confirmation ? (
          <div className="space-y-4 py-2">
            <span className="inline-block rounded bg-[#F3EFE6] px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
              Session Request Confirmed
            </span>
            <h2
              id="booking-modal-title"
              className="font-serif text-[26px] font-bold leading-tight text-[#0F172A]"
            >
              Thank you, {confirmation.schoolName}
            </h2>
            <p className="font-sans text-sm leading-relaxed text-[#475569]">
              {confirmation.message}
            </p>
            <div className="rounded-lg border border-[#E5E0D5] bg-[#F8F6F0] px-4 py-3 font-sans text-xs text-[#334155]">
              Reference ID:{" "}
              <span className="font-bold text-[#0F172A]">
                {confirmation.referenceId}
              </span>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 inline-flex h-[49px] items-center justify-center rounded-lg bg-[#0F172A] px-7 font-sans text-sm font-bold text-white hover:bg-[#1E293B] cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2 pr-6">
              {focusPillar && (
                <span className="inline-block rounded bg-[#F3EFE6] px-2.5 py-1 font-sans text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                  Focus: {focusPillar}
                </span>
              )}
              <h2
                id="booking-modal-title"
                className="font-serif text-[26px] font-bold leading-tight text-[#0F172A]"
              >
                Schedule Your Strategy Session
              </h2>
              <p className="font-sans text-sm leading-relaxed text-[#475569]">
                Direct advisory consultation with Awe Ebenezer to review your
                school&apos;s LET curriculum and teacher enablement roadmap.
              </p>
            </div>

            <div className="space-y-4 pt-1">
              <div>
                <label htmlFor="school-name" className="sr-only">
                  School Name
                </label>
                <input
                  id="school-name"
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="School Name (e.g. Corona Schools, Lagos)"
                  className="h-12 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 font-sans text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="leader-name" className="sr-only">
                  Your Full Name &amp; Designation
                </label>
                <input
                  id="leader-name"
                  type="text"
                  required
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                  placeholder="Your Full Name & Designation"
                  className="h-12 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 font-sans text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="phone-number" className="sr-only">
                  WhatsApp / Direct Phone
                </label>
                <input
                  id="phone-number"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp / Direct Phone (+234 ...)"
                  className="h-12 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 font-sans text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 font-sans text-xs font-medium text-red-700"
              >
                {error}
              </p>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-[49px] items-center justify-center rounded-lg bg-[#0F172A] px-7 font-sans text-sm font-bold text-white transition-colors hover:bg-[#1E293B] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Scheduling..." : "Schedule Strategy Session"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
