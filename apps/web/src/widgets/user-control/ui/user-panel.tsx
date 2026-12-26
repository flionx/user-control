"use client";

import { LogOut, Mail } from "lucide-react";
import { useLogout, useResendVerification } from "@/features/auth";
import { Button } from "@/shared/ui/button";
import { type User } from "@repo/shared";

export function UserPanel({ user }: { user: User | undefined }) {
  const logout = useLogout();
  const resendVerification = useResendVerification();

  const handleLogout = () => {
    logout.mutate();
  };

  const handleResendVerification = () => {
    resendVerification.mutate();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Users</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm">{user?.email}</p>
        {user?.status === "unverified" && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleResendVerification}
            disabled={resendVerification.isPending}
          >
            {resendVerification.isPending ? (
              "Sending..."
            ) : (
              <>
                <Mail />
                Resend verification
              </>
            )}
          </Button>
        )}
        <Button size="icon-sm" onClick={handleLogout} disabled={logout.isPending} title="Log out">
          <LogOut />
        </Button>
      </div>
    </div>
  );
}
