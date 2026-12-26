import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userApi } from "../api/user-api";
import { getErrorMessage } from "@/shared/api/errors";
import type { SortOrder, UsersSortBy } from "@repo/shared";

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (sortBy: UsersSortBy, sortOrder: SortOrder) =>
    [...userKeys.lists(), { sortBy, sortOrder }] as const
};

export function useUsers(sortBy: UsersSortBy, sortOrder: SortOrder) {
  return useQuery({
    queryKey: userKeys.list(sortBy, sortOrder),
    queryFn: () => userApi.getAll({ sortBy, sortOrder }),
    placeholderData: (previousData) => previousData
  });
}

export function useBlockUsers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userApi.block,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      toast.success(`Blocked ${res.count} users`);
      if (res.skippedIds.length) {
        toast.warning(`${res.skippedIds.length} users were skipped`);
      }
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });
}

export function useUnblockUsers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userApi.unblock,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      toast.success(`Unblocked ${res.count} users`);
      if (res.skippedIds.length) {
        toast.warning(`${res.skippedIds.length} users were skipped`);
      }
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });
}

export function useDeleteUsers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userApi.delete,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      toast.success(`Deleted ${res.count} users`);
      if (res.skippedIds.length) {
        toast.warning(`${res.skippedIds.length} users were skipped`);
      }
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });
}

export function useDeleteUnverifiedUsers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userApi.deleteUnverified,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: userKeys.all });
      toast.success(`Deleted ${res.count} unverified users`);
    },
    onError: (err) => toast.error(getErrorMessage(err))
  });
}
