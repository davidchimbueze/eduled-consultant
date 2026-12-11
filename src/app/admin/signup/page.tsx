import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminAuthForm } from "@/components/AdminAuthForm";
import { getAdminSession } from "@/lib/auth";

async function SignUpGate() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  return <AdminAuthForm mode="signup" />;
}

export default function AdminSignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FBF9F5] font-sans text-sm text-[#475569]">
          Loading...
        </div>
      }
    >
      <SignUpGate />
    </Suspense>
  );
}
