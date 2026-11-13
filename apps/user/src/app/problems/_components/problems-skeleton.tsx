import { Skeleton } from "@/components/ui/skeleton";

export function ListCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-card space-y-4 rounded-xl border p-5">
          <div className="space-y-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
          <div className="flex items-center gap-5">
            <Skeleton className="size-20 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-5/6" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-9 w-full sm:w-72" />
        <Skeleton className="h-9 w-full sm:ml-auto sm:w-48" />
      </div>
      <div className="bg-card divide-y overflow-hidden rounded-xl border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3">
            <Skeleton className="size-4 rounded-full" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="ml-auto hidden h-4 w-24 md:block" />
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProblemsPageSkeleton() {
  return (
    <div
      aria-busy
      aria-label="Loading problems"
      className="flex flex-1 flex-col gap-8 px-4 pb-12 lg:px-6"
    >
      <ListCardsSkeleton />
      <TableSkeleton />
    </div>
  );
}
