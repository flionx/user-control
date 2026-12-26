"use client";

import { useLogout } from "@/features/auth";
import { UserControl } from "@/widgets/user-control";
import { Button } from "@/shared/ui/button";

export default function Users() {
  //temp
  const logout = useLogout();
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 p-6">
      <Button onClick={() => logout.mutate()} className="w-fit">
        Log out
      </Button>
      <UserControl />
    </main>
  );
}
