"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ResetPasswordContent } from "@/features/auth";

export function ResetPasswordInner() {
  const [isResetPassword, setResetPassword] = useState(false);
  const token = useSearchParams().get("token");

  return (
    <>
      <h1 className="mb-2 text-3xl font-semibold">Reset password</h1>
      {isResetPassword && (
        <p className="text-muted-foreground mb-6 text-sm">Enter your new password.</p>
      )}
      <ResetPasswordContent token={token} onReset={() => setResetPassword(true)} />
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground text-sm">Loading...</p>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
