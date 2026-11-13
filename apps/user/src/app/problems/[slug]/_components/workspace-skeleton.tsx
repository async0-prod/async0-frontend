import { Skeleton } from "@/components/ui/skeleton";

export function WorkspaceSkeleton() {
  return (
    <div
      aria-busy
      aria-label="Loading problem"
      className="flex min-h-0 flex-1 gap-3 px-4 pb-4 lg:px-6"
    >
      <div className="bg-card flex flex-1 flex-col overflow-hidden rounded-xl border lg:max-w-[42%]">
        <div className="flex h-11 items-center gap-3 border-b px-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="space-y-4 p-5">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-3 w-16" />
          <div className="space-y-2 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
          </div>
          <Skeleton className="mt-6 h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      </div>

      <div className="bg-card hidden flex-1 flex-col overflow-hidden rounded-xl border lg:flex">
        <div className="flex h-11 items-center border-b px-4">
          <Skeleton className="h-4 w-24" />
          <div className="ml-auto flex gap-2">
            <Skeleton className="size-7" />
            <Skeleton className="size-7" />
            <Skeleton className="size-7" />
          </div>
        </div>
        <EditorSkeleton />
        <div className="flex h-12 items-center gap-2 border-t px-3">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="ml-auto h-8 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
    </div>
  );
}

export function EditorSkeleton() {
  const widths = ["w-1/3", "w-1/2", "w-2/5", "w-3/5", "w-1/4", "w-1/2", "w-1/5"];
  return (
    <div className="flex-1 space-y-3 p-5">
      {widths.map((w, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-3 w-4" />
          <Skeleton className={`h-3 ${w}`} />
        </div>
      ))}
    </div>
  );
}
