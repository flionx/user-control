import { type UserStatus } from "@repo/shared";
import { type UserServer } from "../../modules/users/users.schema";

export const getUserStatus = (
  user: Pick<UserServer, "isBlocked" | "isEmailVerified">
): UserStatus => (user.isBlocked ? "blocked" : user.isEmailVerified ? "active" : "unverified");
