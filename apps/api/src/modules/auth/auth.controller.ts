import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { clearAuthCookie, setAuthCookie } from "../../shared/lib/auth-cookie";
import { EmailService } from "./email.service";
import type {
  ResetPasswordInput,
  LoginInput,
  RegisterInput,
  ForgotPasswordInput,
  VerifyTokenInput
} from "@repo/shared";

export class AuthController {
  static async register(req: Request, res: Response) {
    const user = await AuthService.registerUser(req.body as RegisterInput);
    await EmailService.sendToken(user);
    setAuthCookie(res, user.id);
    return res.status(201).json({ user });
  }

  static async login(req: Request, res: Response) {
    const user = await AuthService.loginUser(req.body as LoginInput);
    setAuthCookie(res, user.id);
    return res.status(200).json({ user });
  }

  static async logout(_req: Request, res: Response) {
    clearAuthCookie(res);
    return res.status(200).json({ message: "Logged out successfully" });
  }

  static async me(_req: Request, res: Response) {
    const user = await AuthService.getById(res.locals.userId);
    return res.status(200).json({ user });
  }

  static async verifyEmail(req: Request, res: Response) {
    const { token } = req.body as VerifyTokenInput;
    await EmailService.verifyToken(token);
    return res.status(200).json({ message: "Email verified successfully" });
  }

  static async resendVerification(_req: Request, res: Response) {
    await EmailService.resendToken(res.locals.userId);
    return res.status(200).json({ message: "Verification email sent" });
  }

  static async forgotPassword(req: Request, res: Response) {
    const { email } = req.body as ForgotPasswordInput;
    await AuthService.sendPasswordResetToken(email);
    return res
      .status(200)
      .json({ message: "If the email is registered, a password reset link has been sent" });
  }

  static async verifyResetPasswordToken(req: Request, res: Response) {
    const { token } = req.body as VerifyTokenInput;
    await AuthService.verifyResetPasswordToken(token);
    return res.status(200).json({ message: "Password reset token verified successfully" });
  }

  static async resetPassword(req: Request, res: Response) {
    await AuthService.resetPassword(req.body as ResetPasswordInput);
    return res.status(200).json({ message: "Password changed successfully" });
  }
}
