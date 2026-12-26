import type { Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "@repo/shared";

export const AUTH_COOKIE_NAME = "token";
const SESSION_TTL_SECONDS = 24 * 60 * 60;

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/"
} as const;

export function setAuthCookie(res: Response, userId: User["id"]) {
  const token = jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: SESSION_TTL_SECONDS,
    algorithm: "HS256"
  });

  res.cookie(AUTH_COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_TTL_SECONDS * 1000 });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions);
}
