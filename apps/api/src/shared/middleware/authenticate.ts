import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { users } from "../../db/schema";
import { env } from "../config/env";
import { ForbiddenError, UnauthorizedError } from "../errors";
import { AUTH_COOKIE_NAME } from "../lib/auth-cookie";

const JWT_SECRET = env.JWT_SECRET;

interface MyJwtPayload extends JwtPayload {
  sub: string;
}

const isMyJwtPayload = (obj: unknown): obj is MyJwtPayload =>
  obj !== null && typeof obj === "object" && "sub" in obj && typeof obj.sub === "string";

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token: unknown = req.cookies?.[AUTH_COOKIE_NAME];

  if (typeof token !== "string" || token === "") {
    return next(new UnauthorizedError("Authentication token is required"));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    if (!isMyJwtPayload(decoded)) {
      return next(new UnauthorizedError("Invalid or expired token"));
    }

    const [user] = await db
      .select({ id: users.id, isBlocked: users.isBlocked })
      .from(users)
      .where(eq(users.id, decoded.sub))
      .limit(1);

    if (!user) return next(new UnauthorizedError("User not found"));
    if (user.isBlocked) return next(new ForbiddenError("User is blocked"));

    res.locals.userId = user.id;
    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      return next(new UnauthorizedError("Invalid or expired token"));
    }
    next(err);
  }
}
