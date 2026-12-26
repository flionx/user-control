import { listUserIdsSchema, usersQuerySchema } from "@repo/shared";
import { users } from "../../db/schema";

export { listUserIdsSchema, usersQuerySchema };
export type UserServer = typeof users.$inferSelect;
