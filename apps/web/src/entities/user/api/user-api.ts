import { api } from "@/shared/api/client";
import type {
  DeleteUnverifiedUsersResponse,
  DeleteUsersResponse,
  UpdateUsersResponse,
  User,
  UsersQuery
} from "@repo/shared";

export const userApi = {
  getAll: (params: UsersQuery) => {
    const searchParams = new URLSearchParams({
      sortBy: params.sortBy,
      sortOrder: params.sortOrder
    });
    return api.get<User[]>(`/users?${searchParams.toString()}`);
  },
  block: (userIds: User["id"][]) => api.patch<UpdateUsersResponse>("/users/block", { userIds }),
  unblock: (userIds: User["id"][]) => api.patch<UpdateUsersResponse>("/users/unblock", { userIds }),
  delete: (userIds: User["id"][]) => api.delete<DeleteUsersResponse>("/users", { userIds }),
  deleteUnverified: () => api.delete<DeleteUnverifiedUsersResponse>("/users/unverified")
};
