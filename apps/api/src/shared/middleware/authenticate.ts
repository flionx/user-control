import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { UnauthorizedError } from "../errors";
import { AUTH_COOKIE_NAME } from "../lib/auth-cookie";

const JWT_SECRET = env.JWT_SECRET;

interface MyJwtPayload extends JwtPayload {
  sub: string;
}

const isMyJwtPayload = (obj: unknown): obj is MyJwtPayload =>
  obj !== null && typeof obj === "object" && "sub" in obj && typeof obj.sub === "string";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token: unknown = req.cookies?.[AUTH_COOKIE_NAME];

  if (typeof token !== "string" || token === "") {
    return next(new UnauthorizedError("Authentication token is required"));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    if (!isMyJwtPayload(decoded)) {
      return next(new UnauthorizedError("Invalid or expired token"));
    }

    next();
  } catch {
    return next(new UnauthorizedError("Invalid or expired token"));
  }
}
