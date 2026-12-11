"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

interface AdminAuthFormProps {
  mode: "signin" | "signup";
}

export function AdminAuthForm({ mode }: AdminAuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/signin";
      const payload = isSignup
        ? { fullName, email, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Authentication failed. Please try again.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FBF9F5] px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-[440px] flex-1 flex flex-col justify-center">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0F172A] font-sans text-base font-bold text-white transition-transform group-hover:scale-[1.02]">
              EC
            </div>
            <div className="text-left leading-tight">
              <p className="font-serif text-[15px] font-bold tracking-wide text-[#0F172A]">
                EDULED CONSULTANT
              </p>
              <p className="font-sans text-[11px] font-medium text-[#64748B]">
                Admin Advisory Portal
              </p>
            </div>
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-7 sm:p-9 shadow-sm">
          <span className="inline-block rounded bg-[#F3EFE6] px-2.5 py-1 font-sans text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
            {isSignup ? "Admin Registration" : "Admin Access"}
          </span>

          <h1 className="mt-3 font-serif text-2xl sm:text-[26px] font-bold text-[#0F172A]">
            {isSignup ? "Create Admin Account" : "Sign In to Admin"}
          </h1>
          <p className="mt-1.5 font-sans text-sm text-[#475569]">
            {isSignup
              ? "Register an administrator account to manage school strategy session bookings."
              : "Sign in to review and manage incoming school strategy session bookings."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <div>
                <label
                  htmlFor="auth-full-name"
                  className="mb-1.5 block font-sans text-xs font-semibold text-[#334155]"
                >
                  Full Name
                </label>
                <input
                  id="auth-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Awe Ebenezer Oluwatoba"
                  className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-sans text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block font-sans text-xs font-semibold text-[#334155]"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@eduledconsultant.org"
                className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-sans text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block font-sans text-xs font-semibold text-[#334155]"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isSignup ? "Minimum 8 characters" : "Enter your password"
                }
                className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-sans text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
              />
            </div>

            {isSignup && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block font-sans text-xs font-semibold text-[#334155]"
                >
                  Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 font-sans text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 font-sans text-xs font-medium text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#0F172A] px-6 font-sans text-sm font-semibold text-white transition-colors hover:bg-[#1E293B] disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? isSignup
                  ? "Creating account..."
                  : "Signing in..."
                : isSignup
                  ? "Create Admin Account"
                  : "Sign In"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#E5E0D5] pt-5 text-center font-sans text-xs text-[#475569]">
            {isSignup ? (
              <>
                Already have an admin account?{" "}
                <Link
                  href="/admin/signin"
                  className="font-semibold text-[#0F172A] underline underline-offset-2 hover:text-[#92400E]"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                Need an admin account?{" "}
                <Link
                  href="/admin/signup"
                  className="font-semibold text-[#0F172A] underline underline-offset-2 hover:text-[#92400E]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="font-sans text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
          >
            &larr; Return to Eduled Consultant homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
