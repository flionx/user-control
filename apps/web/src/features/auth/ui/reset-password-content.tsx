"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { cn } from "cn";
import { Loader } from "lucide-react";
import { useResetPasswordVerify } from "../model/queries";
import { ResetPasswordForm } from "./reset-password-form";
import { buttonVariants } from "@/shared/ui/button";

interface ResetPasswordContentProps {
  token: string | null;
  onReset: () => void;
}

export function ResetPasswordContent({ token, onReset }: ResetPasswordContentProps) {
  const verify = useResetPasswordVerify();
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verify.mutate({ token });
  }, [token, verify]);

  if (!token || verify.isError) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground text-sm">
          The reset link is invalid or has expired. Request a new one
        </p>
        <Link href="/forgot-password" className={cn(buttonVariants(), "w-full py-5")}>
          Request a new link
        </Link>
      </div>
    );
  }

  if (verify.isPending || verify.isIdle) {
    return (
      <div className="text-muted-foreground flex items-center gap-3 text-sm">
        <Loader className="size-5 animate-spin" />
        Verifying reset link...
      </div>
    );
  }

  if (verify.isSuccess) {
    return <ResetPasswordForm token={token} onReset={onReset} />;
  }

  return null;
}
