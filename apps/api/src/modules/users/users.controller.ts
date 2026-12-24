import type { Request, Response } from "express";
import { UsersService } from "./users.service";
import { clearAuthCookie } from "../../shared/lib/auth-cookie";
import type { ListUserIds, UsersQuery } from "@repo/shared";

export class UsersController {
  static async getUsers(req: Request, res: Response) {
    const users = await UsersService.getUsers(req.query as UsersQuery);
    return res.status(200).json({ users });
  }

  static async blockUsers(req: Request, res: Response) {
    const { userIds } = req.body as ListUserIds;
    const { updatedIds, skippedIds } = await UsersService.setBlockStatus(userIds, true);

    if (userIds.some((id) => id === res.locals.userId)) {
      clearAuthCookie(res);
    }

    return res.status(200).json({
      message: "Users blocked successfully",
      count: updatedIds.length,
      updatedIds,
      skippedIds
    });
  }

  static async unblockUsers(req: Request, res: Response) {
    const { userIds } = req.body as ListUserIds;
    const { updatedIds, skippedIds } = await UsersService.setBlockStatus(userIds, false);

    return res.status(200).json({
      message: "Users unblocked successfully",
      count: updatedIds.length,
      updatedIds,
      skippedIds
    });
  }

  static async deleteUsers(req: Request, res: Response) {
    const { userIds } = req.body as ListUserIds;

    const { deletedIds, skippedIds } = await UsersService.deleteUsers(userIds);
    if (userIds.some((id) => id === res.locals.userId)) {
      clearAuthCookie(res);
    }

    return res.status(200).json({
      message: "Users deleted successfully",
      count: deletedIds.length,
      deletedIds,
      skippedIds
    });
  }

  static async deleteUnverifiedUsers(_req: Request, res: Response) {
    const deletedUsers = await UsersService.deleteUnverifiedUsers();
    if (deletedUsers.some((user) => user.id === res.locals.userId)) {
      clearAuthCookie(res);
    }

    return res
      .status(200)
      .json({ message: "Users deleted successfully", count: deletedUsers.length });
  }
}
