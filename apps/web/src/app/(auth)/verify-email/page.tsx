"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { Loader } from "lucide-react";
import { useVerifyEmail } from "@/features/auth";
import { buttonVariants } from "@/shared/ui/button";
import Link from "next/link";

export function VerifyEmail() {
  const token = useSearchParams().get("token");
  const router = useRouter();
  const verify = useVerifyEmail();
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verify.mutate({ token });
  }, [token, router, verify]);

  if (verify.isSuccess || verify.isError || !token) {
    return (
      <>
        <h1 className="mb-2 text-3xl font-semibold">
          {verify.isSuccess ? "Email verified" : "Verification failed"}
        </h1>
        <p className="text-muted-foreground mb-6 text-sm">
          {verify.isSuccess
            ? "Your email has been verified. You may leave this page"
            : "The link is invalid or has expired. Request a new one"}
        </p>
        <Link href="/users" className={cn(buttonVariants(), "py-5")}>
          Go home
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="mb-2 text-3xl font-semibold">Verifying your email</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        <Loader className="animate-spin" />
        Please wait...
      </p>
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground text-sm">Loading...</p>}>
      <VerifyEmail />
    </Suspense>
  );
}
