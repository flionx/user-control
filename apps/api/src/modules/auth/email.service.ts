import escapeHTML from "escape-html";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { emailTokens, users } from "../../db/schema";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../shared/errors";
import { generateToken, hashToken } from "../../shared/lib/email-token";
import { sendEmail } from "../../shared/lib/send-email";
import { env } from "../../shared/config/env";
import { type User } from "@repo/shared";

const EMAIL_VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export class EmailService {
  static async sendToken(user: Pick<User, "id" | "email" | "name">) {
    const token = generateToken();
    const tokenHash = hashToken(token);

    await db.transaction(async (tx) => {
      await tx.delete(emailTokens).where(eq(emailTokens.userId, user.id));

      await tx.insert(emailTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + EMAIL_VERIFY_TOKEN_TTL_MS)
      });
    });

    const verifyEmailUrl = `${env.WEB_URL}/verify-email?token=${encodeURIComponent(token)}`;
    const safeUrl = escapeHTML(verifyEmailUrl);

    await sendEmail({
      toEmail: user.email,
      name: user.name,
      subject: "Email confirmation",
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <body>
        <p>Hello, ${escapeHTML(user.name)}!</p>
        <p>Confirm your email address by clicking on this link:</p>
        <a href="${safeUrl}">${safeUrl}</a>
        <p><i>The link will expire in 24 hours. If you didn't request it, you can safely ignore this email</i></p>
        </body>
        </html>
        `
    });
  }

  static async verifyToken(token: string) {
    const tokenHash = hashToken(token);

    const [row] = await db
      .select({
        id: emailTokens.id,
        userId: emailTokens.userId,
        expiresAt: emailTokens.expiresAt
      })
      .from(emailTokens)
      .where(eq(emailTokens.tokenHash, tokenHash));

    if (!row) throw new UnauthorizedError("Invalid verification token");

    if (row.expiresAt < new Date()) {
      await db.delete(emailTokens).where(eq(emailTokens.id, row.id));
      throw new UnauthorizedError("Verification token expired");
    }

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(users)
        .set({
          isEmailVerified: true,
          updatedAt: new Date()
        })
        .where(eq(users.id, row.userId))
        .returning({ id: users.id });

      if (!updated) throw new NotFoundError("User no longer exists");

      await tx.delete(emailTokens).where(eq(emailTokens.id, row.id));
    });
  }

  static async resendToken(userId: User["id"]) {
    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        isEmailVerified: users.isEmailVerified
      })
      .from(users)
      .where(eq(users.id, userId));

    if (!user) throw new NotFoundError("User not found");
    if (user.isEmailVerified) throw new ConflictError("Email is already verified");

    await this.sendToken(user);
  }
}
