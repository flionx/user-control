"use client";

import {
  flexRender,
  tableFeatures,
  useTable,
  rowSelectionFeature,
  type RowSelectionState,
  type Updater,
  type ColumnDef
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Checkbox } from "@/shared/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { formatDateTime, formatRelative } from "@/shared/lib/format-date";
import type { SortOrder, User, UsersSortBy } from "@repo/shared";

interface UsersTableProps {
  users: User[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: (updater: Updater<RowSelectionState>) => void;
  sortBy: UsersSortBy;
  sortOrder: SortOrder;
  onSortChange: (sortBy: UsersSortBy) => void;
}

function SortableHeader({
  label,
  column,
  sortBy,
  sortOrder,
  onSortChange
}: {
  label: string;
  column: UsersSortBy;
  sortBy: UsersSortBy;
  sortOrder: SortOrder;
  onSortChange: (column: UsersSortBy) => void;
}) {
  const isActive = sortBy === column;

  return (
    <button
      type="button"
      onClick={() => onSortChange(column)}
      className="hover:text-foreground inline-flex cursor-pointer items-center gap-2 font-medium"
    >
      {label}
      {isActive ? (
        sortOrder === "asc" ? (
          <ArrowUp className="size-4" />
        ) : (
          <ArrowDown className="size-4" />
        )
      ) : null}
    </button>
  );
}

function getColumns(
  sortBy: UsersSortBy,
  sortOrder: SortOrder,
  onSortChange: (column: UsersSortBy) => void
): ColumnDef<typeof features, User>[] {
  return [
    {
      id: "select",
      header: ({ table }) => {
        const allSelected = table.getIsAllRowsSelected();
        const someSelected = table.getIsSomeRowsSelected();

        return (
          <Checkbox
            checked={allSelected}
            indeterminate={someSelected && !allSelected}
            onCheckedChange={() => table.toggleAllRowsSelected()}
          />
        );
      },
      cell: ({ row }) => (
        <Checkbox checked={row.getIsSelected()} onCheckedChange={() => row.toggleSelected()} />
      )
    },
    {
      accessorKey: "name",
      header: () => (
        <SortableHeader
          label="Name"
          column="name"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
        />
      )
    },
    {
      accessorKey: "email",
      header: () => (
        <SortableHeader
          label="Email"
          column="email"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
        />
      )
    },
    {
      accessorKey: "lastLoginAt",
      header: () => (
        <SortableHeader
          label="Last activity"
          column="lastLoginAt"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
        />
      ),
      cell: ({ row }) => {
        const value = row.original.lastLoginAt;
        return <span title={formatDateTime(value)}>{formatRelative(value)}</span>;
      }
    },
    {
      accessorKey: "status",
      header: () => (
        <SortableHeader
          label="Status"
          column="status"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
        />
      ),
      cell: ({ row }) => {
        const labels = {
          active: "Active",
          blocked: "Blocked",
          unverified: "Unverified"
        };

        return labels[row.original.status];
      }
    }
  ];
}

const features = tableFeatures({ rowSelectionFeature });

interface UsersTableProps {
  users: User[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: (updater: Updater<RowSelectionState>) => void;
}

export function UsersTable({
  users,
  rowSelection,
  onRowSelectionChange,
  sortBy,
  sortOrder,
  onSortChange
}: UsersTableProps) {
  const columns = getColumns(sortBy, sortOrder, onSortChange);

  const table = useTable({
    data: users,
    columns,
    features,
    state: {
      rowSelection
    },
    onRowSelectionChange,
    getRowId: (row) => row.id
  });

  return (
    <div className="overflow-hidden rounded-md border">
      <Table className="min-w-150">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="max-w-50 truncate">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-muted-foreground h-24 text-center"
              >
                No users found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
