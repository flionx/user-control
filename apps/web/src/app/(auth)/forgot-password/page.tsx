"use client";

import { useState } from "react";
import { ForgotPasswordForm } from "@/features/auth";

export default function ForgotPasswordPage() {
  const [isEmailSent, setEmailSent] = useState(false);

  return (
    <>
      <h1 className="mb-2 text-3xl font-semibold">
        {isEmailSent ? "Check your email" : "Forgot password?"}
      </h1>
      {!isEmailSent && (
        <p className="text-muted-foreground mb-6 text-sm">
          Enter your email address and we&apos;ll send you a reset link
        </p>
      )}
      <ForgotPasswordForm onSend={() => setEmailSent(true)} />
    </>
  );
}
