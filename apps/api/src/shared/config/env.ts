import "dotenv/config";
import z from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(4000),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    DATABASE_URL: z.url(),
    DATABASE_CA_CERT: z
      .string()
      .optional()
      .transform((val) => val?.replace(/\\n/g, "\n").trim()),
    BREVO_API_KEY: z.string().min(1),
    EMAIL_FROM: z.string().min(1),
    WEB_URL: z.url().default("http://localhost:3000"),
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000")
      .transform((value) =>
        value
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean)
      )
  })
  .refine((e) => !(e.NODE_ENV === "production" && !e.DATABASE_CA_CERT), {
    message: "DATABASE_CA_CERT is required in production"
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`invalid env variables:\n${parsed.error}`);
}

export const env = parsed.data;
