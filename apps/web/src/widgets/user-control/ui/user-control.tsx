"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import type { RowSelectionState } from "@tanstack/react-table";
import { Ban, Trash, Unlock, UserX } from "lucide-react";
import { useMe } from "@/features/auth";
import {
  useUsers,
  useBlockUsers,
  useDeleteUnverifiedUsers,
  useDeleteUsers,
  useUnblockUsers
} from "@/entities/user";
import { UsersTable } from "@/entities/user";
import { Button } from "@/shared/ui/button";
import { UserPanel } from "./user-panel";
import { getErrorMessage } from "@/shared/api/errors";
import type { SortOrder, User, UsersSortBy } from "@repo/shared";

export function UserControl() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: currentUser } = useMe();

  const [sortBy, setSortBy] = useState<UsersSortBy>("lastLoginAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  const usersQuery = useUsers(sortBy, sortOrder);
  const blockUsers = useBlockUsers();
  const unblockUsers = useUnblockUsers();
  const deleteUsers = useDeleteUsers();
  const deleteUnverified = useDeleteUnverifiedUsers();

  const isActionPending =
    blockUsers.isPending ||
    unblockUsers.isPending ||
    deleteUsers.isPending ||
    deleteUnverified.isPending;

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const clearSelection = () => setRowSelection({});

  const handleSortChange = (column: UsersSortBy) => {
    if (column === sortBy) {
      setSortOrder((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(column);
    setSortOrder(column === "lastLoginAt" ? "desc" : "asc");
  };

  const handleSelfRemoval = (ids: User["id"][]) => {
    if (currentUser && ids.includes(currentUser.id)) {
      queryClient.clear();
      router.replace("/login");
    }
  };

  const handleBlock = () => {
    blockUsers.mutate(selectedIds, {
      onSuccess: (res) => {
        clearSelection();
        handleSelfRemoval(res.updatedIds);
      }
    });
  };

  const handleUnblock = () => {
    unblockUsers.mutate(selectedIds, { onSuccess: clearSelection });
  };

  const handleDelete = async () => {
    await deleteUsers.mutateAsync(selectedIds, {
      onSuccess: (res) => {
        clearSelection();
        handleSelfRemoval(res.deletedIds);
      }
    });
  };

  const handleDeleteUnverified = async () => {
    deleteUnverified.mutate(undefined, {
      onSuccess: (res) => {
        clearSelection();
        if (currentUser?.status === "unverified" && res.count > 0) {
          handleSelfRemoval([currentUser.id]);
        }
      }
    });
  };

  const selectedIds = Object.entries(rowSelection)
    .filter(([, selected]) => selected)
    .map(([id]) => id);

  return (
    <section className="flex flex-col gap-10 sm:gap-y-20">
      <UserPanel user={currentUser} />

      <div className="space-y-4">
        {usersQuery.isPending && (
          <p className="text-muted-foreground py-8 text-center text-sm">Loading users...</p>
        )}
        {usersQuery.isError && (
          <div className="flex flex-col items-center gap-3 py-8">
            <p className="text-destructive text-sm">{getErrorMessage(usersQuery.error)}</p>
            <Button
              variant="outline"
              onClick={() => usersQuery.refetch()}
              disabled={usersQuery.isFetching}
            >
              Try again
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">
            {selectedIds.length > 0
              ? `${selectedIds.length} selected`
              : "Select users to perform actions"}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={handleBlock}
              disabled={!selectedIds.length || isActionPending}
            >
              <Ban />
              Block
            </Button>

            <Button
              size="icon"
              variant="outline"
              title="Unblock selected users"
              onClick={handleUnblock}
              disabled={!selectedIds.length || isActionPending}
            >
              <Unlock />
            </Button>

            <Button
              size="icon"
              variant="outline"
              title="Delete selected users"
              onClick={handleDelete}
              disabled={!selectedIds.length || isActionPending}
            >
              <Trash />
            </Button>

            <Button
              size="icon"
              variant="outline"
              title="Delete all unverified users"
              onClick={handleDeleteUnverified}
              disabled={isActionPending}
            >
              <UserX />
            </Button>
          </div>
        </div>

        {usersQuery.data && (
          <div className={usersQuery.isFetching ? "opacity-60 transition-opacity" : undefined}>
            <UsersTable
              users={usersQuery.data}
              rowSelection={rowSelection}
              onRowSelectionChange={setRowSelection}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
            />
          </div>
        )}
      </div>
    </section>
  );
}
