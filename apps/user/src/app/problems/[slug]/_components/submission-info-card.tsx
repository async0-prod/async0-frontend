"use client";

import { useQuery } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";

import { CodeBlock } from "@/components/code-block";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserSubmissionsByProblemID } from "@/lib/submission";
import { SubmissionStatus, type Problem, type Submission } from "@/lib/types";
import { cn } from "@/lib/utils";

function statusTone(status: Submission["status"]) {
  if (status === "AC") return "text-success";
  if (status === "TLE" || status === "MLE") return "text-warning";
  if (status === "PENDING" || status === "RUNNING") return "text-muted-foreground";
  return "text-destructive";
}

export default function SubmissionInfoCard({ problem }: { problem?: Problem }) {
  const {
    data: submissions,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["submissions", problem?.id],
    queryFn: () => getUserSubmissionsByProblemID(problem!.id),
    enabled: !!problem,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="space-y-2" aria-busy aria-label="Loading submissions">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-muted-foreground text-sm">
        Sign in to see your submissions for this problem.
      </p>
    );
  }

  if (!submissions?.data?.length) {
    return (
      <p className="text-muted-foreground text-sm">
        No submissions yet. Your attempts will show up here.
      </p>
    );
  }

  // A list rather than a table: the panel can be narrow on desktop.
  return (
    <ol className="divide-y rounded-lg border">
      {submissions.data.map((sub) => {
        const date = new Date(sub.created_at);
        return (
          <li key={sub.id} className="flex items-center gap-3 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm font-medium", statusTone(sub.status))}>
                {SubmissionStatus[sub.status] ?? sub.status}
              </p>
              <p className="text-muted-foreground truncate text-xs">
                <time
                  dateTime={date.toISOString()}
                  title={format(date, "EEEE, d MMM yyyy, h:mm a")}
                >
                  {formatDistanceToNow(date, { addSuffix: true })}
                </time>
                {sub.total_testcases != null && (
                  <span className="tabular-nums">
                    {" · "}
                    {sub.passed_testcases ?? 0}/{sub.total_testcases} passed
                  </span>
                )}
              </p>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  View code
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[85vh] overflow-hidden sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className={statusTone(sub.status)}>
                    {SubmissionStatus[sub.status] ?? sub.status}
                  </DialogTitle>
                  <DialogDescription>
                    Submitted {format(date, "d MMM yyyy, h:mm a")}
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-[65vh] overflow-auto rounded-md border">
                  <CodeBlock code={sub.code} lang="js" />
                </div>
              </DialogContent>
            </Dialog>
          </li>
        );
      })}
    </ol>
  );
}
