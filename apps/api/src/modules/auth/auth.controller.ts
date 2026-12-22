import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { clearAuthCookie, setAuthCookie } from "../../shared/lib/auth-cookie";

export class AuthController {
  static async register(req: Request, res: Response) {
    const user = await AuthService.registerUser(req.body);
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
}
