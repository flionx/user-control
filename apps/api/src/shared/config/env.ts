import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000)
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`invalid env variables:\n${parsed.error}`);
}

export const env = parsed.data;
