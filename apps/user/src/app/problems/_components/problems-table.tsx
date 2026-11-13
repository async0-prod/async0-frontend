"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";

import { columns } from "@/app/problems/columns";
import { DataTable } from "@/app/problems/_components/data-table";
import { getTanstackTableProblems } from "@/lib/problem";
import { TableSkeleton } from "./problems-skeleton";

export default function ProblemsTable({
  selectedListID,
}: {
  selectedListID: string | undefined;
}) {
  const {
    data: problems,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["problems", selectedListID],
    queryFn: () => getTanstackTableProblems(selectedListID),
    staleTime: 1000 * 60 * 5,
  });

  if (isLoading) return <TableSkeleton />;

  if (isError) {
    return (
      <div className="bg-card text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-xl border p-8 text-center">
        <AlertTriangle className="text-destructive size-6" aria-hidden />
        <p className="text-foreground font-medium">Couldn&apos;t load problems</p>
        <p className="text-sm">Please try again later.</p>
      </div>
    );
  }

  return <DataTable columns={columns} data={problems?.data ?? []} />;
}
