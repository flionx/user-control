"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMe } from "@/features/auth";
import { Toaster } from "@/shared/ui/sonner";
import { Loader } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { isApiError } from "@/shared/api/errors";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failureCount, error) => {
              if (isApiError(error) && error.status === 401) return false;
              return failureCount < 1;
            },
            refetchOnWindowFocus: false
          }
        }
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors closeButton />
    </QueryClientProvider>
  );
}

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user } = useMe();

  useEffect(() => {
    if (user) router.replace("/users");
  }, [user, router]);

  return <>{children}</>;
}

export function SessionGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, error, refetch, isFetching } = useMe();

  const isUnauthorized = isApiError(error) && error.status === 401;

  useEffect(() => {
    if (isUnauthorized) {
      router.replace("/login");
      toast.error("Your session has ended. Please sign in again");
    }
  }, [isUnauthorized, router]);

  if (user) return <>{children}</>;

  if (error && !isUnauthorized)
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
        <p className="text-muted-foreground text-sm">Could not reach the server</p>
        <Button onClick={() => refetch()} disabled={isFetching} className="w-full py-5">
          Try again
        </Button>
      </div>
    );

  return (
    <div className="text-muted-foreground flex min-h-svh flex-col items-center justify-center gap-3 text-sm">
      <div className="text-muted-foreground flex flex-col items-center gap-3 text-sm">
        <Loader className="animation-duration-1500 size-6 animate-spin" />
        Loading...
      </div>
    </div>
  );
}
