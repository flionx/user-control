import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { users } from "../../db/schema";
import { db } from "../../db";
import { getUserStatus } from "../../shared/lib/get-user-status";
import type { User, UsersQuery } from "@repo/shared";

export class UsersService {
  static async getUsers(query: UsersQuery) {
    const dir = query.sortOrder === "asc" ? asc : desc;
    const statusOrder = sql`CASE WHEN ${users.isBlocked} THEN 2 WHEN ${users.isEmailVerified} THEN 1 ELSE 0 END`;

    const order = [
      query.sortBy === "name"
        ? dir(users.name)
        : query.sortBy === "email"
          ? dir(users.email)
          : query.sortBy === "status"
            ? dir(statusOrder)
            : query.sortOrder === "asc"
              ? sql`${users.lastLoginAt} ASC NULLS LAST`
              : sql`${users.lastLoginAt} DESC NULLS LAST`,
      asc(users.id)
    ];

    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        isEmailVerified: users.isEmailVerified,
        isBlocked: users.isBlocked,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt
      })
      .from(users)
      .orderBy(...order);

    return result.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      status: getUserStatus(user),
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    }));
  }

  static async setBlockStatus(userIds: User["id"][], block: boolean) {
    const rows = await db
      .update(users)
      .set({
        isBlocked: block,
        updatedAt: new Date()
      })
      .where(and(inArray(users.id, userIds), eq(users.isBlocked, !block)))
      .returning({ id: users.id });

    const updatedIds = rows.map((r) => r.id);
    const updatedSet = new Set(updatedIds);

    return {
      updatedIds,
      skippedIds: userIds.filter((id) => !updatedSet.has(id))
    };
  }

  static async deleteUsers(userIds: User["id"][]) {
    const rows = await db
      .delete(users)
      .where(inArray(users.id, userIds))
      .returning({ id: users.id });

    const deletedIds = rows.map((d) => d.id);
    const deletedSet = new Set(deletedIds);

    return {
      deletedIds,
      skippedIds: userIds.filter((id) => !deletedSet.has(id))
    };
  }

  static async deleteUnverifiedUsers() {
    return db.delete(users).where(eq(users.isEmailVerified, false)).returning({ id: users.id });
  }
}
