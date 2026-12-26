export type UserStatus = "unverified" | "active" | "blocked";

export interface User {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface UpdateUsersResponse {
  message: string;
  count: number;
  updatedIds: User["id"][];
  skippedIds: User["id"][];
}
export interface DeleteUsersResponse {
  message: string;
  count: number;
  deletedIds: User["id"][];
  skippedIds: User["id"][];
}
export interface DeleteUnverifiedUsersResponse {
  message: string;
  count: number;
}
export interface MessageResponse {
  message: string;
}
