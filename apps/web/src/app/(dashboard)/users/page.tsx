"use client";

import { useLogout } from "@/features/auth";
import { Button } from "@/shared/ui/button";

export default function Users() {
  //temp
  const logout = useLogout();
  return (
    <main className="flex min-h-screen items-center justify-center">
      <Button onClick={() => logout.mutate()} className="w-fit">
        Log out
      </Button>
    </main>
  );
}
