import bcrypt from "bcrypt";
import escapeHTML from "escape-html";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { passwordResetTokens, users } from "../../db/schema";
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError
} from "../../shared/errors";
import { getUserStatus } from "../../shared/lib/get-user-status";
import { isDuplicateError } from "../../shared/lib/is-dublicate-error";
import { generateToken, hashToken } from "../../shared/lib/email-token";
import { sendEmail } from "../../shared/lib/send-email";
import { env } from "../../shared/config/env";
import type { ResetPasswordInput, LoginInput, RegisterInput, User } from "@repo/shared";

const PASSWORD_RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export class AuthService {
  static async registerUser(input: RegisterInput) {
    const passwordHash = await bcrypt.hash(input.password, 12);

    try {
      const [user] = await db
        .insert(users)
        .values({
          name: input.name,
          email: input.email,
          passwordHash,
          lastLoginAt: new Date()
        })
        .returning();

      if (!user) throw new AppError("Failed to create user", 500);

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        status: getUserStatus(user),
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt
      };
    } catch (err) {
      if (isDuplicateError(err)) {
        throw new ConflictError("User with this email already exists");
      }
      throw err;
    }
  }

  static async loginUser(input: LoginInput) {
    const [user] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);

    if (!user) throw new UnauthorizedError("Invalid email or password");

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
      email: user.email,
      status: getUserStatus(user),
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    };
  }

  static async getById(userId: User["id"]) {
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

    if (!user) throw new NotFoundError("User no longer exists");

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      status: getUserStatus(user),
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    };
  }

  static async sendPasswordResetToken(email: User["email"]) {
    const [user] = await db.select().from(users).where(eq(users.email, email));

    if (!user || !user.isEmailVerified || user.isBlocked) return;

    const token = generateToken();
    const tokenHash = hashToken(token);

    await db.transaction(async (tx) => {
      await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id));

      await tx.insert(passwordResetTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS)
      });
    });

    const passwordResetUrl = `${env.WEB_URL}/reset-password?token=${encodeURIComponent(token)}`;
    const safeUrl = escapeHTML(passwordResetUrl);

    await sendEmail({
      toEmail: user.email,
      name: user.name,
      subject: "Password reset",
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <body>
        <p>Hello, ${escapeHTML(user.name)}!</p>
        <p>Reset your password by clicking on this link:</p>
        <a href="${safeUrl}">${safeUrl}</a>
        <p><i>The link will expire in 30 minutes. If you didn't request it, you can safely ignore this email</i></p>
        </body>
        </html>
        `
    });
  }

  static async resetPassword(input: ResetPasswordInput) {
    const row = await this.verifyResetPasswordToken(input.token);
    const passwordHash = await bcrypt.hash(input.password, 12);

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(users)
        .set({
          passwordHash,
          updatedAt: new Date()
        })
        .where(eq(users.id, row.userId))
        .returning({ id: users.id });

      if (!updated) throw new NotFoundError("User no longer exists");

      await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.id, row.id));
    });
  }

  static async verifyResetPasswordToken(token: string) {
    const tokenHash = hashToken(token);

    const [row] = await db
      .select({
        id: passwordResetTokens.id,
        userId: passwordResetTokens.userId,
        expiresAt: passwordResetTokens.expiresAt
      })
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.tokenHash, tokenHash));

    if (!row) throw new UnauthorizedError("Invalid password reset token");

    if (row.expiresAt < new Date()) {
      await db.delete(passwordResetTokens).where(eq(passwordResetTokens.id, row.id));
      throw new UnauthorizedError("Password reset token expired");
    }

    return {
      id: row.id,
      userId: row.userId
    };
  }
}
