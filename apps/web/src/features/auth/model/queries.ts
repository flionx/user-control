import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth-api";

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
    }
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => queryClient.setQueryData(authKeys.me(), user)
  });
}

export function useMe() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authApi.me,
    retry: false
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => queryClient.clear()
  });
}

export function useVerifyEmail() {
  useMutation({ mutationFn: authApi.verifyEmail, retry: false });
}

export function useResendVerification() {
  useMutation({ mutationFn: authApi.resendVerification });
}

export function useForgotPassword() {
  useMutation({ mutationFn: authApi.forgotPassword });
}

export function useResetPasswordVerify() {
  useMutation({ mutationFn: authApi.resetPasswordVerify, retry: false });
}

export function useResetPassword() {
  useMutation({ mutationFn: authApi.resetPassword });
}
