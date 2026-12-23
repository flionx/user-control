import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { users } from "../../db/schema";
import { AppError, ConflictError, ForbiddenError, UnauthorizedError } from "../../shared/errors";
import { getUserStatus } from "../../shared/lib/get-user-status";
import { isDuplicateError } from "../../shared/lib/is-dublicate-error";
import type { LoginInput, RegisterInput } from "@repo/shared";

export class AuthService {
  static async registerUser(input: RegisterInput) {
    const email = input.email.trim().toLowerCase();

    const passwordHash = await bcrypt.hash(input.password, 12);

    try {
      const [user] = await db
        .insert(users)
        .values({
          name: input.name,
          email,
          passwordHash
        })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email
        });

      if (!user) throw new AppError("Failed to create user", 500);

      return user;
    } catch (err) {
      if (isDuplicateError(err)) {
        throw new ConflictError("User with this email already exists");
      }
      throw err;
    }
  }

  static async loginUser(input: LoginInput) {
    const email = input.email.trim().toLowerCase();

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) throw new UnauthorizedError("Invalid email or password");
    if (user.isBlocked) throw new ForbiddenError("User is blocked");

    await db
      .update(users)
      .set({
        lastLoginAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, user.id));

    return {
      id: user.id,
      name: user.name,
      email: user.email
    };
  }

  static async getById(userId: string) {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        isEmailVerified: users.isEmailVerified,
        isBlocked: users.isBlocked,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new UnauthorizedError("User no longer exists");
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      status: getUserStatus(user),
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    };
  }
}
