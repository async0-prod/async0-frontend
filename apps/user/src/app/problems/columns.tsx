"use client";

import Link from "next/link";
import type { Column, ColumnDef, RowData } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, CheckCircle2, Circle } from "lucide-react";

import { DifficultyBadge } from "@/components/difficulty-badge";
import { Button } from "@/components/ui/button";
import type { TanstackProblem } from "@/lib/types";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    className?: string;
  }
}

function SortHeader<T>({ column, label }: { column: Column<T>; label: string }) {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground hover:text-foreground -ml-2.5 h-8 px-2.5 text-xs font-medium"
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      {label}
      <Icon className="size-3.5" aria-hidden />
    </Button>
  );
}

const headerText = "text-muted-foreground text-xs font-medium";

export const columns: ColumnDef<TanstackProblem>[] = [
  {
    accessorKey: "has_solved",
    header: () => <span className="sr-only">Status</span>,
    cell: ({ row }) =>
      row.getValue("has_solved") ? (
        <CheckCircle2 className="text-success size-4" aria-label="Solved" />
      ) : (
        <Circle className="text-muted-foreground/40 size-4" aria-label="Not solved" />
      ),
    size: 44,
  },
  {
    accessorKey: "name",
    header: ({ column }) => <SortHeader column={column} label="Problem" />,
    cell: ({ row }) => (
      <Link
        href={`/problems/${row.original.slug}`}
        className="line-clamp-1 font-medium outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "list_names",
    header: () => <span className={headerText}>List</span>,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs">
        {(row.getValue("list_names") as string[])[0]}
      </span>
    ),
    filterFn: (row, columnId, filterValue) =>
      (row.getValue(columnId) as string[]).includes(filterValue),
    meta: { className: "hidden lg:table-cell" },
  },
  {
    accessorKey: "topic_names",
    header: () => <span className={headerText}>Topic</span>,
    cell: ({ row }) => {
      const topics = row.getValue("topic_names") as string[];
      return (
        <span className="text-muted-foreground text-xs">
          {topics[0]}
          {topics.length > 1 && (
            <span className="ml-1 opacity-70" title={topics.slice(1).join(", ")}>
              +{topics.length - 1}
            </span>
          )}
        </span>
      );
    },
    filterFn: (row, columnId, filterValue) =>
      (row.getValue(columnId) as string[]).includes(filterValue),
    meta: { className: "hidden md:table-cell" },
  },
  {
    accessorKey: "difficulty",
    header: ({ column }) => <SortHeader column={column} label="Difficulty" />,
    cell: ({ row }) => <DifficultyBadge difficulty={row.getValue("difficulty")} />,
    sortingFn: (a, b) => {
      const order = ["EASY", "MEDIUM", "HARD", "NA"];
      return (
        order.indexOf(a.getValue("difficulty")) -
        order.indexOf(b.getValue("difficulty"))
      );
    },
    size: 120,
  },
];
