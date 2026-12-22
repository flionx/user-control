import { Router } from "express";
import { validate } from "../../shared/middleware/validate";
import { loginSchema, registerSchema } from "./auth.schema";
import { AuthController } from "./auth.controller";

const router = Router();

router.post("/register", validate(registerSchema), AuthController.register);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/logout", AuthController.logout);

export { router as authRouter };
