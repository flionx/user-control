import { Router } from "express";
import { AuthController } from "./auth.controller";
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyTokenSchema
} from "./auth.schema";
import { validate } from "../../shared/middleware/validate";
import { authenticate } from "../../shared/middleware/authenticate";

const router = Router();

router.post("/register", validate(registerSchema), AuthController.register);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/logout", AuthController.logout);
router.get("/me", authenticate, AuthController.me);

router.post("/verify-email", validate(verifyTokenSchema), AuthController.verifyEmail);
router.post("/resend-verification", authenticate, AuthController.resendVerification);

router.post("/forgot-password", validate(forgotPasswordSchema), AuthController.forgotPassword);
router.post(
  "/forgot-password/verify",
  validate(verifyTokenSchema),
  AuthController.verifyResetPasswordToken
);
router.post("/reset-password", validate(resetPasswordSchema), AuthController.resetPassword);

export { router as authRouter };
