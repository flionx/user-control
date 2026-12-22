import z from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().trim().max(255),
  password: z.string().min(1)
});

export const loginSchema = z.object({
  email: z.email().trim().max(255),
  password: z.string().min(1)
});

export const verifyEmailSchema = z.object({
  token: z.hex().length(64)
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
