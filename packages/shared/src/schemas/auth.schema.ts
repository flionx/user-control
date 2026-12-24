import z from "zod";

const name = z.string().trim().min(1).max(100);
const email = z.string().trim().toLowerCase().pipe(z.email()).pipe(z.string().max(255));
const token = z.hex().length(64);
const password = z.string().min(1);

export const registerSchema = z.object({ name, email, password });
export const loginSchema = z.object({ email, password });

export const verifyTokenSchema = z.object({ token });

export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ token, password });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyTokenInput = z.infer<typeof verifyTokenSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
