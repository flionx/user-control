import { Router } from "express";
import { AuthController } from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schema";
import { verifyEmailSchema } from "@repo/shared";
import { validate } from "../../shared/middleware/validate";
import { authenticate } from "../../shared/middleware/authenticate";

const router = Router();

router.post("/register", validate(registerSchema), AuthController.register);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/logout", AuthController.logout);
router.post("/me", authenticate, AuthController.me);

router.post("/verify-email", validate(verifyEmailSchema), AuthController.verifyEmail);
router.post("/resend-verification", authenticate, AuthController.resendVerification);

export { router as authRouter };
