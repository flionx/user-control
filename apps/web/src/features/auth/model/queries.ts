"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "../api/auth-api";
import { getErrorMessage, isApiError } from "@/shared/api/errors";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const
};

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      toast.success("Account created");
    }
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      toast.success("Signed in");
    },
    onError: (error) => {
      if (isApiError(error) && error.status === 403) {
        toast.error("User is blocked");
      }
    }
  });
}

export function useMe() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.me,
    retry: false,
    staleTime: 5 * 60_000
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Signed out");
      router.replace("/login");
    },
    onError: () => toast.error("Couldn't sign out. Try again")
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: authApi.verifyEmail,
    retry: false,
    onSuccess: () => toast.success("Email verified"),
    onError: (error) => {
      if (isApiError(error)) {
        if (error.status === 404) toast.error("User no longer exists");
        return;
      }
      toast.error("Link is invalid or has expired");
    }
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: () => toast.success("Verification email sent"),
    onError: (error) => {
      if (isApiError(error)) {
        if (error.status === 409) toast.error("Email is already verified");
        if (error.status === 404) toast.error("User not found");
        return;
      }
      toast.error("Couldn't resend the email");
    }
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => toast.success("Check your email for a reset link"),
    onError: () => toast.error("Couldn't send the email")
  });
}

export function useResetPasswordVerify() {
  return useMutation({
    mutationFn: authApi.resetPasswordVerify,
    retry: false,
    onError: () => toast.error("Link is invalid or has expired")
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => toast.success("Password updated"),
    onError: (error) => toast.error(getErrorMessage(error))
  });
}
