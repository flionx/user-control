import { Router } from "express";
import { UsersController } from "./users.controller";
import { authenticate } from "../../shared/middleware/authenticate";
import { validateQuery } from "../../shared/middleware/validateQuery";
import { validate } from "../../shared/middleware/validate";
import { listUserIdsSchema, usersQuerySchema } from "./users.schema";

const router = Router();

router.use(authenticate);

router.get("/", validateQuery(usersQuerySchema), UsersController.getUsers);
router.patch("/block", validate(listUserIdsSchema), UsersController.blockUsers);
router.patch("/unblock", validate(listUserIdsSchema), UsersController.unblockUsers);
router.delete("/", validate(listUserIdsSchema), UsersController.deleteUsers);
router.delete("/unverified", UsersController.deleteUnverifiedUsers);

export { router as usersRouter };
