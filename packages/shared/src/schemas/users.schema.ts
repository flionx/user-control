import z from "zod";

export const usersQuerySchema = z.object({
  sortBy: z.enum(["lastLoginAt", "name"]).default("lastLoginAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc")
});

export const listUserIdsSchema = z.object({
  userIds: z.array(z.uuid()).min(1)
});

export type UsersQuery = z.infer<typeof usersQuerySchema>;
export type UsersSortBy = UsersQuery["sortBy"];
export type SortOrder = UsersQuery["sortOrder"];

export type ListUserIds = z.infer<typeof listUserIdsSchema>;
