import type {
  ForgotPasswordInput,
  LoginInput,
  MessageResponse,
  RegisterInput,
  ResetPasswordInput,
  User,
  VerifyTokenInput
} from "@repo/shared";
import { api } from "@/shared/api/client";

export const authApi = {
  register: (body: RegisterInput) => api.post<User>("/auth/register", body),
  login: (body: LoginInput) => api.post<User>("/auth/login", body),
  logout: () => api.post<MessageResponse>("/auth/logout"),
  me: () => api.get<User>("/auth/me"),

  verifyEmail: (body: VerifyTokenInput) => api.post<MessageResponse>("/auth/verify-email", body),
  resendVerification: () => api.post<MessageResponse>("/auth/resend-verification"),

  forgotPassword: (body: ForgotPasswordInput) =>
    api.post<MessageResponse>("/auth/forgot-password", body),
  resetPasswordVerify: (body: VerifyTokenInput) =>
    api.post<MessageResponse>("/auth/reset-password/verify", body),
  resetPassword: (body: ResetPasswordInput) =>
    api.post<MessageResponse>("/auth/reset-password", body)
};
