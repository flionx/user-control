import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { clearAuthCookie, setAuthCookie } from "../../shared/lib/auth-cookie";
import { EmailService } from "./email.service";

export class AuthController {
  static async register(req: Request, res: Response) {
    const user = await AuthService.registerUser(req.body);
    await EmailService.sendToken(user);
    setAuthCookie(res, user.id);
    return res.status(201).json({ user });
  }

  static async login(req: Request, res: Response) {
    const user = await AuthService.loginUser(req.body);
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
    await EmailService.verifyToken(req.body.token);
    return res.status(200).json({ message: "Email verified successfully" });
  }

  static async resendVerification(_req: Request, res: Response) {
    await EmailService.resendToken(res.locals.userId);
    return res.status(200).json({ message: "Verification email sent" });
  }
}
